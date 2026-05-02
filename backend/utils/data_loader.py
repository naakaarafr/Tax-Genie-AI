import json
import os
from typing import Dict, Any

def load_tax_rules(fy: str = "FY2024-25") -> Dict[str, Any]:
    """
    Dynamically load tax rules for a specific financial year.
    """
    # Get absolute path to the data folder
    base_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    filepath = os.path.join(base_path, "data", "tax_rules.json")
    
    with open(filepath, "r") as f:
        all_rules = json.load(f)
        
    return all_rules.get(fy, all_rules.get("FY2024-25"))
