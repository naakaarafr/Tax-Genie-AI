from backend.services.tax_calculator import calculate_total_tax
from backend.services.recommendation_engine import generate_recommendations
import json

def test_recommendations():
    profile = {
        "gross_salary": 1200000,
        "basic_salary": 500000,
        "hra_received": 200000,
        "rent_paid": 150000,
        "is_metro": True,
        "deductions": {
            "80C": 100000,
            "80D": 0,
            "80CCD_1B": 0,
            "24B": 0,
            "80TTA": 5000
        }
    }

    print("--- Tax Calculation Results ---")
    tax_results = calculate_total_tax(profile)
    print(f"Recommended Regime: {tax_results['recommended_regime']}")
    print(f"Old Tax: Rs.{tax_results['old_regime_tax']}")
    print(f"New Tax: Rs.{tax_results['new_regime_tax']}")
    
    print("\n--- Optimization Recommendations ---")
    recs = generate_recommendations(profile, tax_results)
    for i, rec in enumerate(recs, 1):
        print(f"{i}. {rec['title']} ({rec['section']})")
        print(f"   Potential Saving: Rs.{rec['saving_amount']}")
        print(f"   Action: {rec['action']}")
        print(f"   Priority: {rec['priority']}\n")

if __name__ == "__main__":
    test_recommendations()
