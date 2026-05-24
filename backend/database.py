import os
from motor.motor_asyncio import AsyncIOMotorClient

# ---------------------------------------------------
# MongoDB Configuration
# ---------------------------------------------------

# Read MongoDB URI from environment variable
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

# Create Async Mongo Client
client = AsyncIOMotorClient(MONGO_URI)

# Select CleanChain Database
db = client["cleanchain"]

# Collections
users_collection = db["users"]
campaigns_collection = db["campaigns"]
funding_collection = db["funding"]
impact_reports_collection = db["impact_reports"]

# ---------------------------------------------------
# Database Connection Test
# ---------------------------------------------------

async def check_db_connection():
    try:
        await client.admin.command("ping")
        print("✅ Successfully connected to MongoDB")
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")