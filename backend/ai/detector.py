import os
from ultralytics import YOLO

def detect_trash(image_path, model_path="model/best.pt"):
    """
    Detects trash objects in an image using the trained YOLOv8 model.
    """
    if not os.path.exists(model_path):
        # Fallback to the base model if trained model is missing for testing
        print(f"Warning: Trained model not found at {model_path}. Using yolov8n.pt for simulation.")
        model = YOLO("yolov8n.pt")
    else:
        model = YOLO(model_path)

    try:
        results = model(image_path)
    except FileNotFoundError:
        print(f"Error: Image not found at {image_path}")
        return 0, []
    
    # Check if there are results
    if not results:
        return 0, []
    
    result = results[0]
    boxes = result.boxes
    
    detected_objects = []
    
    for box in boxes:
        # Get class ID and probability score
        cls_id = int(box.cls[0].item())
        class_name = model.names[cls_id]
        
        # We can map generic yolov8n names to TACO-like names for simulation if needed,
        # but the prompt implies we've trained on TACO so `model.names` will have TACO names.
        detected_objects.append(class_name)

    trash_count = len(detected_objects)
    return trash_count, detected_objects
