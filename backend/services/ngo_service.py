# =============================================================================
# CleanChain — NGO Service (Read-Only)
# =============================================================================
# Async functions to query NGO data from existing MongoDB collections.
# This module does NOT write to the database.
# =============================================================================

from backend.database import users_collection, campaigns_collection


async def get_verified_ngos(limit: int = 20) -> list:
    """
    Get all admin-verified NGOs.
    """
    cursor = users_collection.find(
        {"role": "ngo", "verified": True}
    ).limit(limit)

    ngos = await cursor.to_list(length=limit)

    return [
        {
            "name": ngo["name"],
            "email": ngo["email"],
            "status": "Verified",
        }
        for ngo in ngos
    ]


async def get_top_ngos(limit: int = 10) -> list:
    """
    Get NGOs ranked by number of approved campaigns.
    """
    verified_ngos = await get_verified_ngos(limit=50)

    ranked = []
    for ngo in verified_ngos:
        # Count approved campaigns for this NGO
        count = await campaigns_collection.count_documents(
            {"ngo_name": ngo["name"], "approved_by_admin": True}
        )
        ranked.append({
            "name": ngo["name"],
            "email": ngo["email"],
            "campaign_count": count,
        })

    # Sort by campaign count descending
    ranked.sort(key=lambda x: x["campaign_count"], reverse=True)
    return ranked[:limit]
