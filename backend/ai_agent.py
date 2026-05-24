# =============================================================================
# CleanChain — AI Agent
# =============================================================================
# Lightweight intent-based AI assistant that parses user queries, detects
# intent via keyword matching, calls the appropriate service module, and
# returns a formatted text response.
#
# This module does NOT modify any existing system logic.
# =============================================================================

import re
from backend.services.campaign_service import (
    get_top_campaigns,
    search_campaigns,
    get_campaigns_needing_funding,
    get_campaign_by_id,
)
from backend.services.ngo_service import get_verified_ngos, get_top_ngos
from backend.services.report_service import get_reports, get_report_by_campaign


# -----------------------------------------------------------------------------
# INTENT DETECTION
# -----------------------------------------------------------------------------

def detect_intent(query: str) -> tuple[str, dict]:
    """
    Parse a natural-language query into an intent and optional parameters.

    Returns:
        (intent_name, params_dict)
    """
    q = query.lower().strip()

    # Funding action — "fund <campaign_id>"
    fund_match = re.search(r"fund\s+(cmp-[\w-]+)", q, re.IGNORECASE)
    if fund_match:
        return "funding_action", {"campaign_id": fund_match.group(1).upper()}

    # Report for a specific campaign
    report_match = re.search(r"report.*?(cmp-[\w-]+)", q, re.IGNORECASE)
    if report_match:
        return "report_lookup_single", {"campaign_id": report_match.group(1).upper()}

    # Campaign search with location keyword
    search_match = re.search(
        r"(?:campaign|cleanup|campaigns).*?(?:in|near|at|around)\s+(.+)", q
    )
    if search_match:
        return "campaign_search", {"keyword": search_match.group(1).strip()}

    # Needs funding
    if any(kw in q for kw in ["need funding", "needs funding", "unfunded", "still need"]):
        return "campaigns_needing_funding", {}

    # Reports / verification
    if any(kw in q for kw in ["report", "verification", "verified report", "impact"]):
        return "report_lookup", {}

    # NGO ranking
    if any(kw in q for kw in ["top ngo", "best ngo", "highest", "ranking", "ngo rank"]):
        return "ngo_ranking", {}

    # NGO listing
    if "ngo" in q:
        return "ngo_list", {}

    # Campaign listing (general)
    if any(kw in q for kw in ["campaign", "cleanup", "top campaign"]):
        return "campaign_list", {}

    # Funding status
    if any(kw in q for kw in ["fund", "funding", "escrow"]):
        return "campaigns_needing_funding", {}

    # Help / fallback
    return "help", {}


# -----------------------------------------------------------------------------
# INTENT HANDLERS
# -----------------------------------------------------------------------------

async def handle_campaign_list() -> str:
    campaigns = await get_top_campaigns(limit=10)
    if not campaigns:
        return "No approved campaigns found yet."

    lines = ["🏕️ **Top Cleanup Campaigns:**\n"]
    for i, c in enumerate(campaigns, 1):
        status_icon = "✅" if c["funding_status"] == "Locked" else "⏳"
        lines.append(
            f"{i}. **{c['title']}** — {c['location']}\n"
            f"   NGO: {c['ngo_name']} | Goal: ₹{c['funding_goal']:,.0f} | "
            f"Funding: {status_icon} {c['funding_status']}"
        )
    return "\n".join(lines)


async def handle_campaign_search(keyword: str) -> str:
    campaigns = await search_campaigns(keyword)
    if not campaigns:
        return f"No campaigns found matching **\"{keyword}\"**."

    lines = [f"🔍 **Campaigns matching \"{keyword}\":**\n"]
    for i, c in enumerate(campaigns, 1):
        lines.append(
            f"{i}. **{c['title']}** — {c['location']}\n"
            f"   NGO: {c['ngo_name']} | Goal: ₹{c['funding_goal']:,.0f}"
        )
    return "\n".join(lines)


async def handle_campaigns_needing_funding() -> str:
    campaigns = await get_campaigns_needing_funding()
    if not campaigns:
        return "All approved campaigns are currently funded. 🎉"

    lines = ["💰 **Campaigns Needing Funding:**\n"]
    for i, c in enumerate(campaigns, 1):
        lines.append(
            f"{i}. **{c['title']}** — {c['location']}\n"
            f"   NGO: {c['ngo_name']} | Goal: ₹{c['funding_goal']:,.0f}"
        )
    return "\n".join(lines)


async def handle_ngo_list() -> str:
    ngos = await get_verified_ngos()
    if not ngos:
        return "No verified NGOs found yet."

    lines = ["🌱 **Verified NGOs:**\n"]
    for i, ngo in enumerate(ngos, 1):
        lines.append(f"{i}. **{ngo['name']}** — {ngo['email']}")
    return "\n".join(lines)


async def handle_ngo_ranking() -> str:
    ngos = await get_top_ngos()
    if not ngos:
        return "No verified NGOs found yet."

    lines = ["🏆 **Top NGOs by Campaign Count:**\n"]
    for i, ngo in enumerate(ngos, 1):
        lines.append(
            f"{i}. **{ngo['name']}** — {ngo['campaign_count']} campaign(s)"
        )
    return "\n".join(lines)


async def handle_report_lookup() -> str:
    reports = await get_reports(limit=10)
    if not reports:
        return "No impact reports submitted yet."

    lines = ["📋 **Recent Verification Reports:**\n"]
    for i, r in enumerate(reports, 1):
        score_str = f"{r['cleanup_score']}%" if r['cleanup_score'] != "N/A" else "Pending"
        fv_link = f"Document ID: `{r['fileverse_document_id']}`" if r["fileverse_document_id"] else "Not uploaded"
        lines.append(
            f"{i}. **Campaign {r['campaign_id']}**\n"
            f"   Cleanup Score: {score_str} | "
            f"Before: {r['before_objects']} → After: {r['after_objects']}\n"
            f"   Fileverse: {fv_link}"
        )
    return "\n".join(lines)


async def handle_report_single(campaign_id: str) -> str:
    report = await get_report_by_campaign(campaign_id)
    if not report:
        return f"No impact report found for campaign **{campaign_id}**."

    score_str = f"{report['cleanup_score']}%" if report['cleanup_score'] != "N/A" else "Pending"
    fv_link = f"Document ID: `{report['fileverse_document_id']}`" if report["fileverse_document_id"] else "Not uploaded"

    return (
        f"📋 **Impact Report — {campaign_id}**\n\n"
        f"Cleanup Score: {score_str}\n"
        f"Objects Before: {report['before_objects']}\n"
        f"Objects After: {report['after_objects']}\n"
        f"Fileverse: {fv_link}\n"
        f"Submitted: {report['submitted_at']}"
    )


async def handle_funding_action(campaign_id: str) -> str:
    campaign = await get_campaign_by_id(campaign_id)
    if not campaign:
        return f"Campaign **{campaign_id}** not found."

    if campaign["funding_status"] == "Locked":
        return f"Campaign **{campaign['title']}** is already funded (₹{campaign['funding_received']:,.0f} locked)."

    return (
        f"💳 **Funding Request — {campaign['title']}**\n\n"
        f"Campaign ID: {campaign_id}\n"
        f"Location: {campaign['location']}\n"
        f"Funding Goal: ₹{campaign['funding_goal']:,.0f}\n\n"
        f"To fund this campaign, please go to the **Corporate Dashboard → Escrow Funding** "
        f"section and select this campaign. The blockchain transaction will be initiated "
        f"through the secure escrow system."
    )


def handle_help() -> str:
    return (
        "🤖 **CleanChain AI Assistant**\n\n"
        "Here are some things you can ask me:\n\n"
        "• **Show top campaigns** — View the best cleanup campaigns\n"
        "• **Campaigns near Mumbai** — Search by location\n"
        "• **Which campaigns need funding?** — Find unfunded campaigns\n"
        "• **Show verified NGOs** — List admin-approved NGOs\n"
        "• **Which NGO has the most campaigns?** — NGO rankings\n"
        "• **Show reports** — View verification reports\n"
        "• **Report for CMP-2026-001** — Single campaign report\n"
        "• **Fund CMP-2026-001** — Funding information\n"
    )


# -----------------------------------------------------------------------------
# MAIN ENTRY POINT
# -----------------------------------------------------------------------------

async def handle_query(query: str) -> str:
    """
    Process a natural-language query and return a formatted response.
    """
    if not query or not query.strip():
        return handle_help()

    intent, params = detect_intent(query)

    handlers = {
        "campaign_list": lambda: handle_campaign_list(),
        "campaign_search": lambda: handle_campaign_search(params.get("keyword", "")),
        "campaigns_needing_funding": lambda: handle_campaigns_needing_funding(),
        "ngo_list": lambda: handle_ngo_list(),
        "ngo_ranking": lambda: handle_ngo_ranking(),
        "report_lookup": lambda: handle_report_lookup(),
        "report_lookup_single": lambda: handle_report_single(params.get("campaign_id", "")),
        "funding_action": lambda: handle_funding_action(params.get("campaign_id", "")),
        "help": lambda: help_sync(),
    }

    handler = handlers.get(intent)
    if handler:
        result = handler()
        # If the handler is async (returns a coroutine), await it
        if hasattr(result, "__await__"):
            return await result
        return result

    return handle_help()


def help_sync() -> str:
    """Synchronous wrapper for help text."""
    return handle_help()
