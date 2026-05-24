# =============================================================================
# CleanChain — Report Service (Read-Only)
# =============================================================================
# Async functions to query impact reports from existing MongoDB collections.
# This module does NOT write to the database.
# =============================================================================

from backend.database import impact_reports_collection


async def get_reports(limit: int = 20) -> list:
    """
    Get recent impact reports with Fileverse document IDs.
    """
    cursor = impact_reports_collection.find().sort("submitted_at", -1).limit(limit)
    reports = await cursor.to_list(length=limit)

    return [
        {
            "campaign_id": r.get("campaign_id", "N/A"),
            "ngo_id": r.get("ngo_id", "N/A"),
            "cleanup_score": r.get("cleanup_score", "N/A"),
            "before_objects": r.get("before_objects", "N/A"),
            "after_objects": r.get("after_objects", "N/A"),
            "fileverse_document_id": r.get("fileverse_document_id", None),
            "submitted_at": str(r.get("submitted_at", "N/A")),
        }
        for r in reports
    ]


async def get_report_by_campaign(campaign_id: str) -> dict | None:
    """
    Get the impact report for a specific campaign.
    """
    report = await impact_reports_collection.find_one({"campaign_id": campaign_id})
    if not report:
        return None

    return {
        "campaign_id": report.get("campaign_id", "N/A"),
        "ngo_id": report.get("ngo_id", "N/A"),
        "cleanup_score": report.get("cleanup_score", "N/A"),
        "before_objects": report.get("before_objects", "N/A"),
        "after_objects": report.get("after_objects", "N/A"),
        "fileverse_document_id": report.get("fileverse_document_id", None),
        "submitted_at": str(report.get("submitted_at", "N/A")),
    }
