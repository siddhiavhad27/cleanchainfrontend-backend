from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017")
db = client["cleanchain"]
impact_reports_collection = db["impact_reports"]



