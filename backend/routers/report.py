from fastapi import APIRouter, Response
from backend.utils.pdf_generator import generate_tax_report_pdf

router = APIRouter()

@router.get("/pdf")
async def get_pdf_report(user_id: str = "Demo User"):
    """
    Generate and return a sample PDF report.
    In a real app, this would fetch results from the DB/Session.
    """
    # Mock results for demo
    mock_results = {
        "recommended_regime": "New Regime",
        "old_regime_tax": 105560.0,
        "new_regime_tax": 71500.0,
        "savings": 34060.0,
        "deductions_used": {"80C": 100000.0, "80D": 0.0}
    }
    
    pdf_buffer = generate_tax_report_pdf(user_id, mock_results)
    
    return Response(
        content=pdf_buffer.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=tax_report_{user_id}.pdf"}
    )
