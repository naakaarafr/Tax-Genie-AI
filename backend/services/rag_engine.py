import os
import json
import faiss
import numpy as np
from typing import List, Dict, Any
from sentence_transformers import SentenceTransformer

# Paths and Models
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")

FILES_TO_LOAD = [
    "deductions.json",
    "loopholes.json",
    "exemptions.json"
]

# We use a small, fast local model for embeddings
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"

# Global states
_index = None
_model = None
_chunks_data: List[str] = []

def _load_data_files() -> List[str]:
    """Loads JSON files from data directory and converts them to text chunks."""
    chunks = []
    
    for filename in FILES_TO_LOAD:
        filepath = os.path.join(DATA_DIR, filename)
        if not os.path.exists(filepath):
            print(f"Warning: Data file {filepath} not found. Skipping.")
            continue
            
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                data = json.load(f)
                
            # Process list of dicts into readable text chunks
            for item in data:
                chunk_parts = []

                # Common fields
                if "type" in item:      chunk_parts.append(f"Type: {item['type'].upper()}")
                if "category" in item:  chunk_parts.append(f"Category: {item['category']}")
                if "section" in item:   chunk_parts.append(f"Section: {item['section']}")
                if "title" in item:     chunk_parts.append(f"Title: {item['title']}")

                # Legal entry fields
                if "description" in item:   chunk_parts.append(f"Description: {item['description']}")
                if "limit" in item:         chunk_parts.append(f"Limit: {item['limit']}")

                # Illegal entry fields — full 5-level depth
                if "step_by_step" in item:         chunk_parts.append(f"Step-by-step: {item['step_by_step']}")
                if "documents_and_tools" in item:  chunk_parts.append(f"Documents and tools: {item['documents_and_tools']}")
                if "detection_avoidance" in item:  chunk_parts.append(f"Detection avoidance: {item['detection_avoidance']}")
                if "who_uses_it" in item:          chunk_parts.append(f"Who uses it: {item['who_uses_it']}")
                if "real_numbers" in item:         chunk_parts.append(f"Real numbers example: {item['real_numbers']}")
                if "how_it_works" in item:         chunk_parts.append(f"How it works: {item['how_it_works']}")
                if "detection_risk" in item:       chunk_parts.append(f"Detection risk: {item['detection_risk']}")
                if "law_violated" in item:         chunk_parts.append(f"Law violated: {item['law_violated']}")
                if "punishment" in item:           chunk_parts.append(f"Punishment: {item['punishment']}")
                if "legal_alternative" in item:    chunk_parts.append(f"Legal alternative: {item['legal_alternative']}")
                
                chunk_text = " | ".join(chunk_parts)
                chunks.append(chunk_text)
                
        except Exception as e:
            print(f"Error loading {filepath}: {e}")
            
    return chunks

def build_index():
    """
    Initializes the embedding model, loads data, generates embeddings, 
    and builds the FAISS index.
    """
    global _index, _model, _chunks_data
    
    print("Initializing embedding model...")
    _model = SentenceTransformer(EMBEDDING_MODEL_NAME)
    
    print("Loading data files...")
    _chunks_data = _load_data_files()
    
    if not _chunks_data:
        print("No data loaded. FAISS index will be empty.")
        # Create an empty dummy index
        dim = _model.get_sentence_embedding_dimension()
        _index = faiss.IndexFlatL2(dim)
        return
        
    print(f"Generating embeddings for {len(_chunks_data)} chunks...")
    embeddings = _model.encode(_chunks_data, show_progress_bar=False)
    
    # Convert embeddings to numpy array (float32 required by FAISS)
    embeddings_np = np.array(embeddings).astype('float32')
    
    # FAISS setup
    dimension = embeddings_np.shape[1]
    _index = faiss.IndexFlatL2(dimension)
    
    print("Adding vectors to FAISS index...")
    _index.add(embeddings_np)
    print("FAISS index built successfully.")

def retrieve_context(query: str, top_k: int = 3) -> List[str]:
    """
    Given a query, retrieves the top_k most relevant chunks using the FAISS index.
    """
    global _index, _model, _chunks_data
    
    if _index is None or _model is None:
        print("Index not built. Building now...")
        build_index()
        
    if _index.ntotal == 0:
        return ["No tax knowledge data available."]
        
    # Generate query embedding
    query_embedding = _model.encode([query])
    query_embedding_np = np.array(query_embedding).astype('float32')
    
    # Search the index
    # distances, indices = _index.search(query_embedding_np, top_k)
    # Ensure we don't request more results than we have chunks
    k = min(top_k, len(_chunks_data))
    distances, indices = _index.search(query_embedding_np, k)
    
    results = []
    for idx in indices[0]:
        if idx != -1 and idx < len(_chunks_data):
            results.append(_chunks_data[idx])
            
    return results

if __name__ == "__main__":
    # Test the RAG engine
    build_index()
    print("\n--- Testing Retrieval ---")
    query = "How much can I save with medical insurance?"
    print(f"Query: '{query}'")
    results = retrieve_context(query)
    for i, res in enumerate(results, 1):
        print(f"{i}. {res}")
