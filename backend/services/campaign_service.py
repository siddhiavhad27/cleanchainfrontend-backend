# =============================================================================
# CleanChain — Campaign Service (Read-Only)
# =============================================================================
# Async functions to query campaign data from existing MongoDB collections.
# This module does NOT write to the database.
# =============================================================================

from backend.database import campaigns_collection, funding_collection


async def get_top_campaigns(limit: int = 10) -> list:
    """
    Get admin-approved campaigns, sorted by most recent first.
    """
    cursor = campaigns_collection.find(
        {"approved_by_admin": True}
    ).sort("created_at", -1).limit(limit)

    campaigns = await cursor.to_list(length=limit)

    results = []
    for c in campaigns:
        # Fetch funding status for each campaign
        funding = await funding_collection.find_one({"campaign_id": c["campaign_id"]})
        locked = funding.get("locked_amount_inr", 0) if funding else 0
        status = funding.get("status", "Pending") if funding else "Pending"

        results.append({
            "campaign_id": c["campaign_id"],
            "title": c["title"],
            "location": c["location"],
            "ngo_name": c["ngo_name"],
            "funding_goal": c.get("funding_goal", 0),
            "funding_received": locked,
            "funding_status": status,
            "waste_type": c.get("waste_type", "Mixed"),
            "date": c.get("date", "N/A"),
        })

    return results


async def search_campaigns(keyword: str, limit: int = 10) -> list:
    """
    Search campaigns by title or location (case-insensitive).
    """
    query = {
        "approved_by_admin": True,
        "$or": [
            {"title": {"$regex": keyword, "$options": "i"}},
            {"location": {"$regex": keyword, "$options": "i"}},
        ],
    }
    cursor = campaigns_collection.find(query).limit(limit)
    campaigns = await cursor.to_list(length=limit)

    return [
        {
            "campaign_id": c["campaign_id"],
            "title": c["title"],
            "location": c["location"],
            "ngo_name": c["ngo_name"],
            "funding_goal": c.get("funding_goal", 0),
        }
        for c in campaigns
    ]


async def get_campaigns_needing_funding(limit: int = 10) -> list:
    """
    Get approved campaigns that have not yet been funded by a corporate.
    """
    cursor = campaigns_collection.find(
        {"approved_by_admin": True, "accepted_by_corporate": False}
    ).limit(limit)

    campaigns = await cursor.to_list(length=limit)

    return [
        {
            "campaign_id": c["campaign_id"],
            "title": c["title"],
            "location": c["location"],
            "ngo_name": c["ngo_name"],
            "funding_goal": c.get("funding_goal", 0),
        }
        for c in campaigns
    ]


async def get_campaign_by_id(campaign_id: str) -> dict | None:
    """
    Get a single campaign by its campaign_id.
    """
    campaign = await campaigns_collection.find_one({"campaign_id": campaign_id})
    if not campaign:
        return None

    funding = await funding_collection.find_one({"campaign_id": campaign_id})

    return {
        "campaign_id": campaign["campaign_id"],
        "title": campaign["title"],
        "location": campaign["location"],
        "ngo_name": campaign["ngo_name"],
        "funding_goal": campaign.get("funding_goal", 0),
        "funding_received": funding.get("locked_amount_inr", 0) if funding else 0,
        "funding_status": funding.get("status", "Pending") if funding else "Pending",
        "date": campaign.get("date", "N/A"),
        "waste_type": campaign.get("waste_type", "Mixed"),
    }
