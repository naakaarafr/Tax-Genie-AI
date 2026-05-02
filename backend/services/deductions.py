from typing import Dict, Any
from backend.utils.data_loader import load_tax_rules

TAX_RULES = load_tax_rules("FY2024-25")

def calculate_deductions(
    section_80c: float = 0.0,
    section_80d: float = 0.0,
    section_80ccd_1b: float = 0.0,
    section_24b: float = 0.0,
    section_80tta: float = 0.0,
) -> Dict[str, Any]:
    """
    Calculate used and remaining potential for various tax deductions using dynamic limits.
    """
    limits = TAX_RULES["deduction_limits"]
    
    # Calculate Used
    used_80c = min(section_80c, limits["80C"])
    used_80d = min(section_80d, limits["80D"])
    used_80ccd_1b = min(section_80ccd_1b, limits["80CCD_1B"])
    used_24b = min(section_24b, limits["24B"])
    used_80tta = min(section_80tta, limits["80TTA"])

    total_used = used_80c + used_80d + used_80ccd_1b + used_24b + used_80tta

    # Calculate Remaining
    remaining = {
        "80C": max(0, limits["80C"] - section_80c),
        "80D": max(0, limits["80D"] - section_80d),
        "80CCD_1B": max(0, limits["80CCD_1B"] - section_80ccd_1b),
        "24B": max(0, limits["24B"] - section_24b),
        "80TTA": max(0, limits["80TTA"] - section_80tta),
    }

    return {
        "total_deductions": total_used,
        "breakdown": {
            "80C": used_80c,
            "80D": used_80d,
            "80CCD_1B": used_80ccd_1b,
            "24B": used_24b,
            "80TTA": used_80tta
        },
        "remaining_potential": remaining
    }
