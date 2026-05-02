from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, Optional

from backend.services.tax_calculator import calculate_total_tax
from backend.services.recommendation_engine import generate_recommendations

router = APIRouter()

class UserProfileSchema(BaseModel):
    gross_salary: float
    basic_salary: float
    hra_received: float = 0.0
    rent_paid: float = 0.0
    is_metro: bool = False
    deductions: Optional[Dict[str, float]] = {
        "80C": 0.0,
        "80D": 0.0,
        "80CCD_1B": 0.0,
        "24B": 0.0,
        "80TTA": 0.0
    }

@router.post("/calculate")
async def calculate_tax_endpoint(profile: UserProfileSchema):
    """
    Calculate tax for both regimes and provide recommendations.
    """
    try:
        results = calculate_total_tax(profile.model_dump())
        recommendations = generate_recommendations(profile.model_dump(), results)
        
        return {
            "results": results,
            "recommendations": recommendations
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from backend.services.rag_engine import retrieve_context

@router.get("/calculate")
async def get_tax_calculation(
    salary: float = 1200000, 
    hra: float = 200000, 
    rent: float = 180000
):
    """
    Quick tax calculation via GET query params.
    """
    mock_profile = {
        "gross_salary": salary,
        "basic_salary": salary * 0.4,
        "hra_received": hra,
        "rent_paid": rent,
        "deductions": {"80C": 150000, "80D": 25000}
    }
    results = calculate_total_tax(mock_profile)
    return {"results": results}

@router.get("/loopholes")
async def get_tax_loopholes(query: str = "tax saving loopholes"):
    """
    Retrieve clever tax saving strategies from the RAG engine.
    """
    loopholes = retrieve_context(query, top_k=5)
    return {
        "query": query,
        "strategies": loopholes
    }
