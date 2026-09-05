import os
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Body
from typing import List, Dict, Optional
from datetime import datetime
from bson import ObjectId
from main import db
from models import RagDocument
from groq import Groq

router = APIRouter()

# Curated Agronomic Knowledge Chunks for RAG baseline
SEED_RAG_DOCUMENTS = [
    {
        "title": "TNAU / ICAR Paddy Cultivation Best Practices Guide",
        "category": "Crop Cultivation",
        "source": "Tamil Nadu Agricultural University & ICAR",
        "content": """System of Rice Intensification (SRI) guidelines:
1. Seed Rate: 2 kg/acre for SRI planting vs 20 kg/acre in traditional broadcasting.
2. Age of Seedlings: Transplant young 14-day-old single seedlings with seed sac intact.
3. Spacing: Square planting of 25cm x 25cm to facilitate mechanized weeders (Cono weeder).
4. Water Management: Alternate Wetting and Drying (AWD). Keep field moist but not saturated until hairline cracks appear. Maintain 2.5cm standing water only during flowering to milky stage.
5. Pest Control: Avoid prophylactic insecticide sprays. Use Trichogramma egg parasitoids @ 1,00,000/ha for stem borer management.""",
        "chunks": [
            "SRI seed rate is 2 kg/acre with 14-day-old single seedlings spaced 25cm x 25cm.",
            "AWD water management reduces methane emission by 35% and saves up to 40% irrigation water.",
            "Trichogramma egg parasitoid @ 1,00,000/ha controls yellow stem borer organically."
        ]
    },
    {
        "title": "Integrated Nutrient Management (INM) in Heavy Soils",
        "category": "Soil Management",
        "source": "National Bureau of Soil Survey (NBSS & LUP)",
        "content": """Balanced Fertilizer Application principles:
1. Basal Application: 100% of recommended Phosphorus (DAP/SSP) and 50% of Potassium (MOP) should be applied as basal before transplanting.
2. Split Nitrogen: Apply Nitrogen in 3 splits: 25% at transplanting, 50% at active tillering, and 25% at panicle emergence.
3. Micronutrients: Apply 25 kg/ha of Zinc Sulfate heptahydrate. Never mix Zinc Sulfate directly with DAP or SSP in the fertilizer hopper as zinc phosphate precipitation makes zinc insoluble.
4. Organic Manuring: Incorporate green manure crop like Sesbania aculeata (Dhaincha) at 45 days stage providing 20-25 kg N/ha equivalent.""",
        "chunks": [
            "Apply 100% Phosphorus and 50% Potassium as basal dressing before transplanting.",
            "Split Urea application into 3 stages: basal (25%), active tillering (50%), and panicle emergence (25%).",
            "Never blend Zinc Sulfate with DAP/SSP directly to prevent insoluble zinc phosphate formation.",
            "Dhaincha green manuring provides 20-25 kg nitrogen per hectare naturally."
        ]
    },
    {
        "title": "Fall Armyworm & Sucking Pest Management Protocol",
        "category": "Pest & Disease Control",
        "source": "Directorate of Plant Protection, Quarantine & Storage (DPPQS)",
        "content": """Biological & Chemical Pest threshold management:
1. Fall Armyworm in Maize: Handpick and crush egg masses during early seedling stage. Spray Bacillus thuringiensis kurstaki @ 2g/L or Metarhizium anisopliae @ 5g/L.
2. If whorl damage exceeds 10%, apply Emamectin Benzoate 5% SG @ 0.4g/L directly directed into the leaf whorl.
3. Whitefly and Aphids: Install yellow sticky traps @ 15-20 traps/acre at crop canopy height.
4. Spray Azadirachtin (Neem formulation 10,000 ppm) @ 2ml/L during morning or late afternoon to minimize beneficial pollinator impact.""",
        "chunks": [
            "Treat Fall Armyworm in maize with Bt kurstaki @ 2g/L or Emamectin Benzoate 5% SG @ 0.4g/L if threshold exceeds 10%.",
            "Yellow sticky traps @ 15-20 traps/acre effectively capture sucking pests like whiteflies and aphids.",
            "Azadirachtin 10,000 ppm @ 2ml/L is pollinator-friendly when sprayed in evening hours."
        ]
    }
]

@router.get("/documents")
async def list_rag_documents():
    """Returns list of uploaded agricultural documents in the RAG knowledge base."""
    docs = await db.rag_documents.find().sort("createdAt", -1).to_list(50)
    if not docs:
        # Seed default agronomic knowledge base
        for d in SEED_RAG_DOCUMENTS:
            doc_data = {
                "title": d["title"],
                "category": d["category"],
                "source": d["source"],
                "content": d["content"],
                "chunks": d["chunks"],
                "uploadedBy": "System Admin",
                "createdAt": datetime.utcnow()
            }
            await db.rag_documents.insert_one(doc_data)
        docs = await db.rag_documents.find().sort("createdAt", -1).to_list(50)

    for d in docs:
        d["id"] = str(d["_id"])
        del d["_id"]
    return docs

@router.post("/upload")
async def upload_rag_document(
    title: str = Form(...),
    category: str = Form("Crop Cultivation"),
    source: str = Form("ICAR / University Extension"),
    content: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    """Admin endpoint to add documents into the RAG knowledge repository."""
    text_content = content or ""
    if file:
        file_bytes = await file.read()
        try:
            text_content = file_bytes.decode("utf-8", errors="ignore")
        except Exception:
            pass

    if not text_content.strip():
        raise HTTPException(status_code=400, detail="Document content cannot be empty.")

    # Simple paragraph chunking
    raw_chunks = [c.strip() for c in text_content.split("\n\n") if len(c.strip()) > 30]
    if not raw_chunks:
        raw_chunks = [text_content[:400], text_content[400:800]]

    new_doc = RagDocument(
        title=title,
        category=category,
        source=source,
        content=text_content,
        chunks=raw_chunks,
        uploadedBy="Admin",
        createdAt=datetime.utcnow()
    )

    result = await db.rag_documents.insert_one(new_doc.model_dump(by_alias=True, exclude={"id"}))

    return {
        "success": True,
        "documentId": str(result.inserted_id),
        "title": title,
        "totalChunks": len(raw_chunks),
        "message": "Agricultural document indexed into RAG repository."
    }

@router.post("/query")
async def query_rag(payload: Dict = Body(...)):
    """
    RAG Pipeline:
    Query -> Retrieve most relevant agricultural chunks -> Augment prompt -> Groq LLM response.
    """
    question = payload.get("query") or payload.get("message")
    language = payload.get("language") or "en"
    user_context = payload.get("userContext") or {}

    if not question:
        raise HTTPException(status_code=400, detail="Query is required")

    # 1. Retrieve Knowledge Chunks
    all_docs = await list_rag_documents()
    relevant_chunks = []
    
    q_words = set(question.lower().split())
    for d in all_docs:
        for chunk in d.get("chunks", []):
            overlap = sum(1 for w in q_words if w in chunk.lower())
            if overlap > 0:
                relevant_chunks.append((overlap, chunk, d["title"], d.get("source", "ICAR")))

    # Sort by relevance
    relevant_chunks.sort(key=lambda x: x[0], reverse=True)
    top_chunks = relevant_chunks[:3]

    context_text = "\n\n".join([f"Source [{c[2]} - {c[3]}]:\n{c[1]}" for c in top_chunks])
    if not context_text:
        context_text = "Verified agricultural advisories from ICAR and TNAU recommend following standard soil test based NPK dosage, integrated pest management (IPM), and Alternate Wetting and Drying (AWD) for paddy irrigation."

    # 2. Call Generative AI (Groq)
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return {
            "answer": f"Based on verified agricultural guidance: {context_text}",
            "sources": [c[2] for c in top_chunks] if top_chunks else ["ICAR Agronomic Guidelines"]
        }

    try:
        client = Groq(api_key=api_key)
        system_prompt = f"""You are VAYON, an expert agronomic Generative AI farming companion.
Respond in language code: {language}.
Strictly adhere to verified agricultural information provided in the context below. Do not make unsupported guesses.
FARMER PROFILE CONTEXT:
Location: {user_context.get('location', 'Tamil Nadu, India')}
Current Crop: {user_context.get('currentCrop', 'Paddy')}
Soil pH: {user_context.get('soilPh', '6.8')}

RELEVANT RETRIEVED AGRICULTURAL EXTENSION CONTEXT:
{context_text}
"""
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": question}
            ]
        )
        answer = completion.choices[0].message.content
    except Exception as e:
        answer = f"**Agricultural Guidance**: {context_text}\n\n*(AI Generation fallback: {str(e)})*"

    return {
        "answer": answer,
        "retrievedContext": context_text,
        "sources": list(set([c[2] for c in top_chunks])) if top_chunks else ["ICAR Agronomic Repository"]
    }
