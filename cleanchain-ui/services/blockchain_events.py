from python_integration.blockchain_client import csr_escrow, ngo_registry, impact_verification

def get_recent_events():

    events = []

    try:
        ngo_events = ngo_registry.events.NGORegistered().get_logs()
        for e in ngo_events:
            events.append({
                "type": "NGO Registered",
                "ngo": e["args"]
            })
    except:
        pass


    try:
        fund_events = csr_escrow.events.FundDeposited().get_logs()
        for e in fund_events:
            events.append({
                "type": "CSR Funding",
                "campaign": e["args"]
            })
    except:
        pass


    try:
        impact_events = impact_verification.events.ImpactVerified().get_logs()
        for e in impact_events:
            events.append({
                "type": "Impact Verified",
                "details": e["args"]
            })
    except:
        pass

    return events