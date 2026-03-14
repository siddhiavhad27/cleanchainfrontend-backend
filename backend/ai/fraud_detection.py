def check_fraud(previous_after, new_before, days_since_last):
    """
    Checks for potential fraud based on time threshold and trash reappearance threshold.
    Two rules:
    Rule 1: Time Threshold (Days < 7) -> Rejected
    Rule 2: Trash Reappearance (new_before - previous_after > 10) -> Flagged
    Otherwise -> Approved
    """
    
    # Rule 1
    if days_since_last is not None and days_since_last < 7:
        return "Rejected"
    
    # Rule 2
    if previous_after is not None:
        trash_increase = new_before - previous_after
        if trash_increase > 10:
            return "Flagged"
            
    return "Approved"
