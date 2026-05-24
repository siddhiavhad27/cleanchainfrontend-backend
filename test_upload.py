import requests
import io
import json

url = "http://localhost:8000/verify-cleanup"

# Create dummy image bytes (valid tiny png)
png_data = bytes.fromhex("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da6364f8ffbf1e0005840275a5c68ba00000000049454e44ae426082")

files = {
    "before_image": ("dummy1.png", io.BytesIO(png_data), "image/png"),
    "after_image": ("dummy2.png", io.BytesIO(png_data), "image/png"),
}

try:
    response = requests.post(url, files=files)
    print("STATUS CODE:", response.status_code)
    print("RESPONSE BODY:", response.text)
except Exception as e:
    print("Exception:", e)
