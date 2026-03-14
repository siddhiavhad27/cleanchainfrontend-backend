# =============================================================================
# CleanChain AI Verification Pipeline
# =============================================================================
# Production-ready module that performs YOLO-based garbage detection on
# before/after cleanup images, computes a cleanup score, and returns a
# structured verification result.
#
# The YOLO model is loaded ONCE at module level (singleton pattern) so that
# repeated calls to verify_cleanup() do not reload the weights.
# =============================================================================

import os
import cv2
from datetime import datetime
from ultralytics import YOLO

from backend.ai.scoring import calculate_cleanup_score


# -----------------------------------------------------------------------------
# MODEL LOADING (singleton — runs once on first import)
# -----------------------------------------------------------------------------

# Resolve model path relative to THIS file:
#   backend/ai/cleanchain_verify.py  →  backend/ai/models/garbage_detector/best.pt
_CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(_CURRENT_DIR, "models", "garbage_detector", "best.pt")

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(
        f"YOLO model weights not found at: {MODEL_PATH}. "
        "Please place the trained best.pt file in backend/ai/models/garbage_detector/"
    )

print(f"[CleanChain AI] Loading YOLO model from: {MODEL_PATH}")
model = YOLO(MODEL_PATH)
print("[CleanChain AI] Model loaded successfully.")


# -----------------------------------------------------------------------------
# GARBAGE DETECTION
# -----------------------------------------------------------------------------

def detect_garbage(image_path: str, save_name: str) -> tuple:
    """
    Run YOLO inference on a single image.

    Returns:
        (object_count, annotated_image_path)
    """
    results = model(image_path, conf=0.1, iou=0.5)

    count = 0
    for r in results:
        if r.boxes is not None:
            count += len(r.boxes)

    # Draw bounding boxes on the image
    annotated = results[0].plot()

    # Ensure output directory exists
    results_dir = os.path.join(_CURRENT_DIR, "..", "..", "verification_results")
    results_dir = os.path.normpath(results_dir)
    os.makedirs(results_dir, exist_ok=True)

    output_path = os.path.join(results_dir, save_name)
    cv2.imwrite(output_path, annotated)

    return count, output_path


# -----------------------------------------------------------------------------
# MAIN VERIFICATION FUNCTION
# -----------------------------------------------------------------------------

def verify_cleanup(before_image_path: str, after_image_path: str) -> dict:
    """
    Full AI verification pipeline.

    1. Detect garbage in the BEFORE image
    2. Detect garbage in the AFTER image
    3. Compute cleanup score (0–100, clamped)
    4. Detect potential fraud (after > before)
    5. Save annotated images with timestamps

    Args:
        before_image_path: Absolute path to the before-cleanup image.
        after_image_path:  Absolute path to the after-cleanup image.

    Returns:
        dict with keys: before_objects, after_objects, removed_objects,
        cleanup_score, fraud_detected, status, before_annotated_path,
        after_annotated_path
    """
    # Validate inputs
    if not os.path.exists(before_image_path):
        raise FileNotFoundError(f"Before image not found: {before_image_path}")
    if not os.path.exists(after_image_path):
        raise FileNotFoundError(f"After image not found: {after_image_path}")

    print("\n[CleanChain AI] Running garbage detection...")

    # Timestamped filenames prevent overwrite collisions
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")

    before_count, before_annotated = detect_garbage(
        before_image_path, f"before_{ts}.png"
    )
    after_count, after_annotated = detect_garbage(
        after_image_path, f"after_{ts}.png"
    )

    # Scoring
    cleanup_score = calculate_cleanup_score(before_count, after_count)
    removed = max(before_count - after_count, 0)

    # Fraud flag: more garbage after cleanup is suspicious
    fraud_detected = after_count > before_count

    result = {
        "before_objects": before_count,
        "after_objects": after_count,
        "removed_objects": removed,
        "cleanup_score": cleanup_score,
        "fraud_detected": fraud_detected,
        "status": "verified",
        "before_annotated_path": before_annotated,
        "after_annotated_path": after_annotated,
    }

    print(f"[CleanChain AI] Before: {before_count} | After: {after_count} "
          f"| Removed: {removed} | Score: {cleanup_score}% "
          f"| Fraud: {fraud_detected}")

    return result


# -----------------------------------------------------------------------------
# STANDALONE TESTING
# -----------------------------------------------------------------------------

if __name__ == "__main__":
    import sys

    if len(sys.argv) == 3:
        before = sys.argv[1]
        after = sys.argv[2]
    else:
        before = input("Enter BEFORE image path: ").strip()
        after = input("Enter AFTER image path: ").strip()

    result = verify_cleanup(before, after)

    print("\n----- CLEANUP VERIFICATION RESULT -----")
    for k, v in result.items():
        print(f"  {k}: {v}")