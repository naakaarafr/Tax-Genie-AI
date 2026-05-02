from typing import List, Dict, Any

def get_marginal_tax_rate(taxable_income: float, is_new_regime: bool) -> float:
    """Helper to estimate the marginal tax rate for saving calculations."""
    if is_new_regime:
        if taxable_income > 1500000: return 0.30
        if taxable_income > 1200000: return 0.20
        if taxable_income > 1000000: return 0.15
        if taxable_income > 700000: return 0.10
        return 0.0
    else:
        if taxable_income > 1000000: return 0.30
        if taxable_income > 500000: return 0.20
        if taxable_income > 250000: return 0.05
        return 0.0

def generate_recommendations(profile: Dict[str, Any], tax_results: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Deterministic recommendation engine for tax optimization.
    """
    recommendations = []
    
    # Extract data
    is_new_regime = tax_results["recommended_regime"] == "New Regime"
    old_taxable_income = tax_results["taxable_income_old"]
    new_taxable_income = tax_results["taxable_income_new"]
    
    # We use the Old Regime marginal rate for these deductions since they don't apply to New Regime
    marginal_rate = get_marginal_tax_rate(old_taxable_income, is_new_regime=False)
    
    # 1. 80C Gap
    gap_80c = tax_results["deductions_remaining"].get("80C", 0)
    if gap_80c > 0:
        potential_saving = gap_80c * marginal_rate
        recommendations.append({
            "title": "Maximize Section 80C",
            "section": "80C",
            "saving_amount": round(potential_saving, 2),
            "action": f"Invest Rs. {gap_80c} in ELSS, PPF, or LIC to fully utilize the 1.5L limit.",
            "priority": "High" if potential_saving > 10000 else "Medium"
        })

    # 2. NPS (80CCD(1B))
    gap_nps = tax_results["deductions_remaining"].get("80CCD_1B", 0)
    if gap_nps > 0:
        potential_saving = gap_nps * marginal_rate
        recommendations.append({
            "title": "Additional NPS Contribution",
            "section": "80CCD(1B)",
            "saving_amount": round(potential_saving, 2),
            "action": f"Invest Rs. {gap_nps} in NPS Tier-1 for an exclusive deduction above 80C.",
            "priority": "High" if potential_saving > 5000 else "Medium"
        })

    # 3. 80D Health Insurance
    gap_80d = tax_results["deductions_remaining"].get("80D", 0)
    if gap_80d > 0:
        potential_saving = gap_80d * marginal_rate
        recommendations.append({
            "title": "Health Insurance Premium",
            "section": "80D",
            "saving_amount": round(potential_saving, 2),
            "action": f"Buy health insurance for yourself or family. Potential additional deduction: Rs. {gap_80d}.",
            "priority": "Medium"
        })

    # 4. HRA Optimization
    hra_received = profile.get("hra_received", 0)
    hra_allowed = tax_results.get("hra_exemption_allowed", 0)
    if hra_received > 0 and hra_allowed < hra_received:
        # Check if rent can be increased (e.g. paying parents)
        suggested_rent = (hra_received + (0.1 * profile.get("basic_salary", 0)))
        current_rent = profile.get("rent_paid", 0)
        
        if current_rent < suggested_rent:
            increase_needed = suggested_rent - current_rent
            potential_saving = (min(hra_received, increase_needed)) * marginal_rate
            if potential_saving > 0:
                recommendations.append({
                    "title": "HRA Optimization",
                    "section": "Exemption",
                    "saving_amount": round(potential_saving, 2),
                    "action": f"Consider increasing rent paid (e.g., to parents via legal rent agreement) by Rs. {round(increase_needed, 2)} to maximize HRA.",
                    "priority": "High"
                })

    # 5. Home Loan Benefits (24b)
    if profile.get("deductions", {}).get("24B", 0) == 0:
        recommendations.append({
            "title": "Home Loan Interest",
            "section": "24(b)",
            "saving_amount": 60000, # Illustrative 30% of 2L
            "action": "If planning a property purchase, a home loan offers up to 2L deduction on interest in the Old Regime.",
            "priority": "Low"
        })

    # Final logic: If user is in New Regime, add a note
    if is_new_regime:
        current_regime_gap = tax_results["old_regime_tax"] - tax_results["new_regime_tax"]
        for rec in recommendations:
            if rec["section"] != "New Regime Promo":
                rec["action"] += f" (Note: Currently you are better off in New Regime by Rs. {round(current_regime_gap, 2)}. You would need multiple investments to make Old Regime viable.)"
                # Keep the saving_amount as the Old Regime potential to allow sorting
                if rec["saving_amount"] < current_regime_gap:
                    rec["priority"] = "Medium-Low"

    # Sort by saving_amount descending
    recommendations.sort(key=lambda x: x["saving_amount"], reverse=True)
    
    return recommendations
