from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from io import BytesIO

def generate_tax_report_pdf(user_id: str, tax_results: dict) -> BytesIO:
    """
    Generate a basic PDF tax report using ReportLab.
    """
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter

    p.setFont("Helvetica-Bold", 16)
    p.drawString(100, height - 50, f"TaxGenie India - Tax Report for {user_id}")
    
    p.setFont("Helvetica", 12)
    y = height - 100
    
    p.drawString(100, y, f"Recommended Regime: {tax_results.get('recommended_regime')}")
    y -= 20
    p.drawString(100, y, f"Old Regime Tax: Rs. {tax_results.get('old_regime_tax')}")
    y -= 20
    p.drawString(100, y, f"New Regime Tax: Rs. {tax_results.get('new_regime_tax')}")
    y -= 20
    p.drawString(100, y, f"Total Savings: Rs. {tax_results.get('savings')}")
    
    y -= 40
    p.setFont("Helvetica-Bold", 14)
    p.drawString(100, y, "Deductions Used:")
    p.setFont("Helvetica", 12)
    y -= 20
    
    for section, amount in tax_results.get("deductions_used", {}).items():
        p.drawString(120, y, f"{section}: Rs. {amount}")
        y -= 20

    p.showPage()
    p.save()
    
    buffer.seek(0)
    return buffer
