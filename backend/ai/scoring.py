# =============================================================================
# CleanChain — Cleanup Score Calculation
# =============================================================================


def calculate_cleanup_score(before_count: int, after_count: int) -> float:
    """
    Calculate the cleanup improvement score.

    Formula:
        score = ((before_count - after_count) / before_count) * 100

    Edge cases:
        - before_count == 0  →  100.0  (area was already clean)
        - score is clamped to [0, 100]

    Args:
        before_count: Number of garbage objects detected before cleanup.
        after_count:  Number of garbage objects detected after cleanup.

    Returns:
        Cleanup score as a float between 0.0 and 100.0.
    """
    if before_count == 0:
        return 100.0

    score = ((before_count - after_count) / before_count) * 100

    # Clamp between 0 and 100
    score = max(0.0, min(100.0, score))

    return round(score, 2)
