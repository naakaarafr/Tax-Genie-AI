from typing import Dict, Any, List
from .hra_calculator import calculate_hra_exemption
from .deductions import calculate_deductions
from backend.utils.data_loader import load_tax_rules

# Load rules once during module initialization
TAX_RULES = load_tax_rules("FY2024-25")

def calculate_tax_from_slabs(taxable_income: float, slabs: List[Dict[str, Any]]) -> float:
    """Generic slab-based tax calculator."""
    tax = 0.0
    for slab in slabs:
        lower = slab["lower"]
        upper = slab["upper"]
        rate = slab["rate"]
        
        if upper is None: # Top slab
            if taxable_income > lower:
                tax += (taxable_income - lower) * rate
        else:
            if taxable_income > upper:
                tax += (upper - lower) * rate
            elif taxable_income > lower:
                tax += (taxable_income - lower) * rate
                break
    return tax

def calculate_old_regime_tax(taxable_income: float) -> float:
    """Calculate tax for Old Regime using dynamic slabs."""
    rules = TAX_RULES["old_regime"]
    tax = calculate_tax_from_slabs(taxable_income, rules["slabs"])
    
    # Rebate 87A
    if taxable_income <= rules["rebate_87a_limit"]:
        tax = max(0, tax - rules["rebate_87a_max"])
    
    return tax

def calculate_new_regime_tax(taxable_income: float) -> float:
    """Calculate tax for New Regime using dynamic slabs."""
    rules = TAX_RULES["new_regime"]
    tax = calculate_tax_from_slabs(taxable_income, rules["slabs"])
    
    # Rebate 87A for New Regime (full rebate up to limit)
    if taxable_income <= rules["rebate_87a_limit"]:
        tax = 0
    # Simple Marginal Relief for new regime
    elif taxable_income > rules["rebate_87a_limit"]:
        tax_before_relief = tax
        extra_income = taxable_income - rules["rebate_87a_limit"]
        if tax_before_relief > extra_income:
            tax = extra_income

    return tax

def apply_surcharge_and_cess(tax: float, taxable_income: float) -> float:
    """Apply dynamic Surcharge and Cess."""
    surcharge_rate = 0.0
    # Thresholds are sorted high to low for easy matching
    for threshold in reversed(TAX_RULES["surcharge_thresholds"]):
        if taxable_income > threshold["limit"]:
            surcharge_rate = threshold["rate"]
            break
            
    total_tax_before_cess = tax + (tax * surcharge_rate)
    cess = total_tax_before_cess * TAX_RULES["cess_rate"]
    
    return total_tax_before_cess + cess

def calculate_total_tax(profile: Dict[str, Any]) -> Dict[str, Any]:
    """
    Main orchestrator for tax calculation.
    """
    gross_salary = profile.get("gross_salary", 0.0)
    basic_salary = profile.get("basic_salary", 0.0)
    hra_received = profile.get("hra_received", 0.0)
    rent_paid = profile.get("rent_paid", 0.0)
    is_metro = profile.get("is_metro", False)
    
    input_deductions = profile.get("deductions", {})
    
    # 1. HRA Exemption (Old Regime)
    hra_exemption = calculate_hra_exemption(
        basic_salary, hra_received, rent_paid, is_metro
    )
    
    # 2. Other Deductions (Old Regime)
    deduction_results = calculate_deductions(
        section_80c=input_deductions.get("80C", 0.0),
        section_80d=input_deductions.get("80D", 0.0),
        section_80ccd_1b=input_deductions.get("80CCD_1B", 0.0),
        section_24b=input_deductions.get("24B", 0.0),
        section_80tta=input_deductions.get("80TTA", 0.0)
    )
    
    # --- OLD REGIME ---
    old_rules = TAX_RULES["old_regime"]
    old_taxable_income = max(0, gross_salary - old_rules["standard_deduction"] - hra_exemption - deduction_results["total_deductions"])
    old_base_tax = calculate_old_regime_tax(old_taxable_income)
    old_total_tax = apply_surcharge_and_cess(old_base_tax, old_taxable_income)
    
    # --- NEW REGIME ---
    new_rules = TAX_RULES["new_regime"]
    new_taxable_income = max(0, gross_salary - new_rules["standard_deduction"])
    new_base_tax = calculate_new_regime_tax(new_taxable_income)
    new_total_tax = apply_surcharge_and_cess(new_base_tax, new_taxable_income)
    
    # --- COMPARISON ---
    recommended = "New Regime" if new_total_tax < old_total_tax else "Old Regime"
    savings = abs(old_total_tax - new_total_tax)
    
    return {
        "old_regime_tax": round(old_total_tax, 2),
        "new_regime_tax": round(new_total_tax, 2),
        "recommended_regime": recommended,
        "savings": round(savings, 2),
        "deductions_used": deduction_results["breakdown"],
        "deductions_remaining": deduction_results["remaining_potential"],
        "hra_exemption_allowed": round(hra_exemption, 2),
        "taxable_income_old": round(old_taxable_income, 2),
        "taxable_income_new": round(new_taxable_income, 2)
    }
