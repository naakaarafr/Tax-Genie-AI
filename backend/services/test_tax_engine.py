from backend.services.tax_calculator import calculate_total_tax

def run_tests():
    test_cases = [
        {
            "name": "Standard Salaried - 12L Income",
            "profile": {
                "gross_salary": 1200000,
                "basic_salary": 500000,
                "hra_received": 200000,
                "rent_paid": 180000,
                "is_metro": True,
                "deductions": {
                    "80C": 150000,
                    "80D": 25000,
                    "80CCD_1B": 50000,
                    "24B": 0,
                    "80TTA": 10000
                }
            }
        },
        {
            "name": "High Earner - 60L Income",
            "profile": {
                "gross_salary": 6000000,
                "basic_salary": 2500000,
                "hra_received": 1000000,
                "rent_paid": 800000,
                "is_metro": True,
                "deductions": {
                    "80C": 150000,
                    "80D": 25000,
                    "80CCD_1B": 50000,
                    "24B": 200000,
                    "80TTA": 10000
                }
            }
        },
        {
            "name": "Entry Level - 7.5L Income",
            "profile": {
                "gross_salary": 750000,
                "basic_salary": 300000,
                "hra_received": 120000,
                "rent_paid": 100000,
                "is_metro": False,
                "deductions": {
                    "80C": 100000,
                    "80D": 0,
                    "80CCD_1B": 0,
                    "24B": 0,
                    "80TTA": 5000
                }
            }
        }
    ]

    for case in test_cases:
        print(f"--- Running Test: {case['name']} ---")
        result = calculate_total_tax(case['profile'])
        print(f"Old Regime Tax: Rs.{result['old_regime_tax']}")
        print(f"New Regime Tax: Rs.{result['new_regime_tax']}")
        print(f"Recommended: {result['recommended_regime']}")
        print(f"Savings: Rs.{result['savings']}")
        print(f"HRA Exemption: Rs.{result['hra_exemption_allowed']}")
        print("-" * 40)

if __name__ == "__main__":
    run_tests()
