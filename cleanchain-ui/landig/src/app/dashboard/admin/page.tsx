'use client';

import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import { Database, ShieldCheck, ClipboardCheck } from 'lucide-react';

type Tab = 'ledger' | 'ngo' | 'campaign';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('ledger');
  
  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'ledger', label: 'Live Ledger', icon: Database },
    { id: 'ngo', label: 'NGO Auth', icon: ShieldCheck },
    { id: 'campaign', label: 'Campaign Audits', icon: ClipboardCheck },
  ];

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Admin Control</h1>
          <p className="text-emerald-400">System governance and blockchain verification.</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-white/10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap
              ${activeTab === tab.id 
                ? 'bg-emerald-600 text-white' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 min-h-[500px]">
        {activeTab === 'ledger' && <LedgerTab />}
        {activeTab === 'ngo' && <NgoAuthTab />}
        {activeTab === 'campaign' && <CampaignAuditTab />}
      </div>
    </div>
  );
}

function LedgerTab() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLedger = async () => {
    try {
      const res = await api.get('/admin/ledger');
      setEvents(res.data);
    } catch (e) {
      console.error('Ledger fetch failed', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
    const interval = setInterval(fetchLedger, 30000); // auto-refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const typeColor: Record<string, string> = {
    NGO_REGISTERED:    'text-blue-400',
    CAMPAIGN_SUBMITTED:'text-yellow-400',
    FUNDS_LOCKED:      'text-orange-400',
    FUNDS_RELEASED:    'text-emerald-400',
    IMPACT_VERIFIED:   'text-purple-400',
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-2xl font-semibold text-white">Live Ledger</h3>
        <button onClick={fetchLedger} className="text-xs text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-lg transition">
          ↻ Refresh
        </button>
      </div>
      {loading ? (
        <div className="text-gray-400 text-center py-10">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="text-gray-400 text-center py-10">No events recorded yet.</div>
      ) : (
        events.map((e, idx) => (
          <div key={idx} className="bg-black/40 border border-white/10 p-4 rounded-xl">
            <p className="font-semibold text-white mb-2">
              Event: <span className={typeColor[e.type] || 'text-gray-300'}>{e.type}</span>
            </p>
            <pre className="text-xs text-gray-400 font-mono bg-black/60 p-3 rounded whitespace-pre-wrap break-all">
{JSON.stringify(e, null, 2)}
            </pre>
          </div>
        ))
      )}
    </div>
  );
}

function NgoAuthTab() {
  const [ngos, setNgos] = useState<any[]>([]);

  const fetchNgos = () => {
    api.get('/users/pending_ngos').then(res => setNgos(res.data)).catch(console.error);
  };
  useEffect(fetchNgos, []);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      await api.post(`/users/verify/${id}?action=${action}`);
      alert(`NGO ${action}d successfully`);
      fetchNgos();
    } catch (e) {
      alert(`Failed to ${action} NGO`);
    }
  };

  if (!ngos.length) return <div className="text-gray-400 text-center py-10">No NGOs pending verification.</div>;

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-semibold text-white mb-6">Pending NGO Auth</h3>
      {ngos.map(ngo => (
        <div key={ngo._id} className="bg-black/40 border border-white/10 p-5 rounded-xl flex justify-between items-center">
          <div>
            <h4 className="text-lg font-semibold text-white">{ngo.name}</h4>
            <p className="text-sm text-gray-400">Email: {ngo.email}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleAction(ngo._id, 'approve')} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg">✅ Approve</button>
            <button onClick={() => handleAction(ngo._id, 'reject')} className="px-4 py-2 bg-red-600/20 text-red-400 hover:bg-red-600/40 font-medium rounded-lg border border-red-500/20">❌ Reject</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function CampaignAuditTab() {
  const [campaigns, setCampaigns] = useState<any[]>([]);

  const fetchCampaigns = () => {
    api.get('/campaigns/pending').then(res => setCampaigns(res.data)).catch(console.error);
  };
  useEffect(fetchCampaigns, []);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      await api.post(`/campaigns/verify/${id}?action=${action}`);
      alert(`Campaign ${action}d successfully`);
      fetchCampaigns();
    } catch (e) {
      alert(`Failed to ${action} campaign`);
    }
  };

  if (!campaigns.length) return <div className="text-gray-400 text-center py-10">No campaigns pending approval.</div>;

  return (
    <div className="grid gap-6">
      <h3 className="text-2xl font-semibold text-white mb-2">Campaign Audits</h3>
      {campaigns.map(c => (
        <div key={c.campaign_id} className="bg-black/40 border border-white/10 p-5 rounded-xl space-y-4">
          <div>
            <h4 className="text-lg font-semibold text-white">{c.title}</h4>
            <p className="text-sm text-gray-400">NGO: <span className="text-white">{c.ngo_name}</span> | ID: {c.campaign_id}</p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm bg-white/5 p-3 rounded-lg">
            <div><span className="text-gray-400">Location:</span> <span className="text-white">{c.location}</span></div>
            <div><span className="text-gray-400">Date:</span> <span className="text-white">{c.date}</span></div>
            <div><span className="text-gray-400">Budget:</span> <span className="text-emerald-400">₹{c.funding_goal?.toLocaleString()}</span></div>
          </div>
          <div className="flex gap-4 pt-2">
            <button onClick={() => handleAction(c.campaign_id, 'approve')} className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg">✅ Approve Campaign</button>
            <button onClick={() => handleAction(c.campaign_id, 'reject')} className="flex-1 py-2 bg-red-600/20 text-red-400 hover:bg-red-600/40 font-medium rounded-lg border border-red-500/20">❌ Reject Campaign</button>
          </div>
        </div>
      ))}
    </div>
  );
}
