'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/services/api';
import { Building2, ListTree, CheckCircle, Wallet, Activity, BarChart, Loader2 } from 'lucide-react';

type Tab = 'ngos' | 'proposals' | 'portfolio' | 'funding' | 'monitoring' | 'analytics';

export default function CorporateDashboard() {
  const { user_id, user_name } = useAuthStore();
  const [activeTab, setActiveTab] = useState<Tab>('ngos');
  
  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'ngos', label: 'Verified NGOs', icon: Building2 },
    { id: 'proposals', label: 'Proposals', icon: ListTree },
    { id: 'portfolio', label: 'Active Portfolio', icon: CheckCircle },
    { id: 'funding', label: 'Smart Funding', icon: Wallet },
    { id: 'monitoring', label: 'Monitoring', icon: Activity },
    { id: 'analytics', label: 'Analytics', icon: BarChart },
  ];

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Corporate Portal</h1>
          <p className="text-emerald-400">Transparency, Trust, and Verified Environmental Responsibility.</p>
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
        {activeTab === 'ngos' && <VerifiedNGOsTab />}
        {activeTab === 'proposals' && <ProposalsTab />}
        {activeTab === 'portfolio' && <PortfolioTab />}
        {activeTab === 'funding' && <FundingTab corpId={user_id} />}
        {activeTab === 'monitoring' && <MonitoringTab />}
        {activeTab === 'analytics' && <AnalyticsTab corpId={user_id} />}
      </div>
    </div>
  );
}

function VerifiedNGOsTab() {
  const [ngos, setNgos] = useState<any[]>([]);
  useEffect(() => {
    api.get('/users/verified_ngos').then(res => setNgos(res.data)).catch(console.error);
  }, []);

  if (!ngos.length) return <div className="text-gray-400 text-center py-10">No verified NGOs found.</div>;
  return (
    <div className="space-y-4">
      <h3 className="text-2xl font-semibold text-white mb-6">Verified Partners</h3>
      <table className="w-full text-left text-sm text-gray-300">
        <thead className="bg-white/5 text-gray-400">
          <tr><th className="p-4 rounded-tl-lg">NGO Name</th><th className="p-4">Email</th><th className="p-4 rounded-tr-lg">Status</th></tr>
        </thead>
        <tbody>
          {ngos.map((ngo, idx) => (
            <tr key={idx} className="border-b border-white/5 hover:bg-white/5">
              <td className="p-4 text-white">{ngo.name}</td>
              <td className="p-4">{ngo.email}</td>
              <td className="p-4 text-emerald-400">✅ Verified</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProposalsTab() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  useEffect(() => {
    api.get('/campaigns/approved').then(res => setCampaigns(res.data.filter((c:any) => !c.accepted_by_corporate))).catch(console.error);
  }, []);

  if (!campaigns.length) return <div className="text-gray-400 text-center py-10">No new campaigns available for funding right now.</div>;
  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-semibold text-white mb-6">Open Proposals</h3>
      {campaigns.map(c => (
        <div key={c.campaign_id} className="bg-black/40 border border-white/10 p-5 rounded-xl">
          <h4 className="text-lg font-semibold text-white">{c.title}</h4>
          <p className="text-sm text-gray-400 mb-4">ID: {c.campaign_id} | NGO: {c.ngo_name}</p>
          <p className="text-sm text-gray-300 mb-4">{c.description}</p>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div><span className="text-gray-400">Location:</span> <span className="text-white">{c.location}</span></div>
            <div><span className="text-gray-400">Budget:</span> <span className="text-emerald-400 font-mono">₹{c.funding_goal?.toLocaleString()}</span></div>
            <div><span className="text-gray-400">Target Vol.:</span> <span className="text-white">{c.volunteers}</span></div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PortfolioTab() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  useEffect(() => {
    api.get('/campaigns/approved').then(res => setCampaigns(res.data.filter((c:any) => c.accepted_by_corporate))).catch(console.error);
  }, []);

  if (!campaigns.length) return <div className="text-gray-400 text-center py-10">No approved funded campaigns.</div>;
  return (
    <div className="space-y-4">
      <h3 className="text-2xl font-semibold text-white mb-6">Active CSR Portfolios</h3>
      {campaigns.map(c => (
        <div key={c.campaign_id} className="p-4 border-l-4 border-emerald-500 bg-white/5 rounded-r-xl">
          <span className="font-semibold text-white">{c.title}</span> <span className="text-sm text-gray-500">(ID: {c.campaign_id})</span>
        </div>
      ))}
    </div>
  );
}

function FundingTab({ corpId }: { corpId: string | null }) {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/campaigns/approved').then(res => {
      const fundable = res.data.filter((c:any) => !c.accepted_by_corporate);
      setCampaigns(fundable);
      if (fundable.length) {
        setSelectedId(fundable[0].campaign_id);
        setAmount(fundable[0].funding_goal);
      }
    }).catch(console.error);
  }, []);

  const handleFund = async () => {
    setLoading(true); setMsg('');
    try {
      await api.post('/funding/lock', { campaign_id: selectedId, corporate_id: corpId, amount_inr: amount });
      setMsg(`₹${amount.toLocaleString()} locked in escrow successfully!`);
      // Update UI state
      setCampaigns(prev => prev.filter(c => c.campaign_id !== selectedId));
      if (campaigns.length > 1) {
        const next = campaigns.find(c => c.campaign_id !== selectedId);
        setSelectedId(next.campaign_id);
        setAmount(next.funding_goal);
      }
    } catch (err) {
      setMsg('Failed to lock funds.');
    }
    setLoading(false);
  };

  if (!campaigns.length) return <div className="text-gray-400 text-center py-10">No campaigns available to fund.</div>;
  
  return (
    <div className="max-w-2xl mx-auto space-y-6 text-center">
      <h3 className="text-2xl font-semibold text-white">Smart Funding</h3>
      {msg && <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">{msg}</div>}
      <div className="text-left space-y-4">
        <div>
          <label className="text-sm text-gray-400">Select Campaign to Fund</label>
          <select value={selectedId} onChange={(e) => {
            setSelectedId(e.target.value);
            setAmount(campaigns.find(c => c.campaign_id === e.target.value)?.funding_goal || 0);
          }} className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2.5 text-white">
            {campaigns.map(c => <option key={c.campaign_id} value={c.campaign_id}>[{c.campaign_id}] {c.title} (₹{c.funding_goal?.toLocaleString()})</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm text-gray-400">Funding Amount (INR)</label>
          <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2.5 text-white" />
        </div>
        <button disabled={loading} onClick={handleFund} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 rounded-lg flex justify-center items-center gap-2">
          {loading ? <Loader2 className="animate-spin"/> : '🔒 Lock Funds in Smart Escrow'}
        </button>
      </div>
    </div>
  );
}

function MonitoringTab() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [report, setReport] = useState<any>(null);
  const [fStatus, setFStatus] = useState<string>('');

  useEffect(() => {
    api.get('/campaigns/approved').then(res => {
      const funded = res.data.filter((c:any) => c.accepted_by_corporate);
      setCampaigns(funded);
      if (funded.length) setSelectedId(funded[0].campaign_id);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (selectedId) {
      api.get(`/impact-reports/${selectedId}`).then(res => setReport(res.data)).catch(() => setReport(null));
      api.get(`/funding/status/${selectedId}`).then(res => setFStatus(res.data.status)).catch(() => setFStatus(''));
    }
  }, [selectedId]);

  const handleRelease = async () => {
    try {
      await api.post('/funding/release', { campaign_id: selectedId });
      alert('Funds successfully released to NGO!');
      setFStatus('Released');
    } catch (e) { alert('Failed to release funds'); }
  };

  if (!campaigns.length) return <div className="text-gray-400 text-center py-10">No funded campaigns available.</div>;

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-semibold text-white mb-6">AI Monitoring</h3>
      <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="w-full max-w-xl bg-black/50 border border-white/10 rounded-lg p-2.5 text-white">
        {campaigns.map(c => <option key={c.campaign_id} value={c.campaign_id}>[{c.campaign_id}] {c.title}</option>)}
      </select>

      {report ? (
        <div className="bg-black/40 border border-white/10 p-5 rounded-xl space-y-4">
          <h4 className="text-lg font-semibold text-white">Report Details <span className="text-sm text-gray-400 font-normal ml-2">(Submitted: {report.submitted_at?.split('T')[0]})</span></h4>

          
          {report.before_image_url && report.after_image_url && (
            <div className="grid grid-cols-2 gap-4 my-6">
              <div className="space-y-2">
                <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">AI Analysis: Before</p>
                <div className="aspect-video relative rounded-lg overflow-hidden border border-white/10">
                  <img src={report.before_image_url} alt="Before" className="object-cover w-full h-full" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-emerald-400 uppercase tracking-wider font-semibold">AI Analysis: After (Cleaned)</p>
                <div className="aspect-video relative rounded-lg overflow-hidden border border-emerald-500/20">
                  <img src={report.after_image_url} alt="After" className="object-cover w-full h-full" />
                </div>
              </div>
            </div>
          )}

          <div className="bg-emerald-500/10 p-5 rounded-xl border border-emerald-500/20">
            <h5 className="font-semibold text-emerald-400 mb-2">AI Analysis Summary</h5>
            <p className="text-sm text-emerald-200 whitespace-pre-wrap">{report.analysis}</p>
          </div>

          <div className="pt-4 border-t border-white/10">
            <h5 className="font-semibold text-white mb-4">Escrow Actions</h5>
            {fStatus === 'Locked' ? (
              <button onClick={handleRelease} className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 px-6 rounded-lg transition">
                ✅ Verify Impact & Release Funds
              </button>
            ) : fStatus === 'Released' ? (
              <div className="text-emerald-400 font-medium">✨ Funds already Released</div>
            ) : (
              <div className="text-gray-400">Status: {fStatus}</div>
            )}
          </div>
        </div>
      ) : (
         <div className="text-yellow-500 bg-yellow-500/10 p-4 rounded-lg border border-yellow-500/20">No impact report submitted by NGO yet.</div>
      )}
    </div>
  );
}

function AnalyticsTab({ corpId }: { corpId: string | null }) {
  const [metrics, setMetrics] = useState<any>({});
  
  useEffect(() => {
    api.get(`/corporate/csr-impact/${corpId}`).then(res => {
      let data = res.data;
      if (Array.isArray(data) && data.length > 0) data = data[0];
      setMetrics(data.metrics || {});
    }).catch(console.error);
  }, [corpId]);

  const totalFunded = metrics["Total Campaigns Funded"] || 0;
  const reportsSubmitted = metrics["Reports Submitted"] || 0;
  const completionRate = totalFunded > 0 ? Math.floor((reportsSubmitted / totalFunded) * 100) : 0;

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-semibold text-white mb-6">CSR Analytics</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-black/40 border border-white/10 p-5 rounded-xl text-center"><p className="text-sm text-gray-400 mb-2">Campaigns Funded</p><p className="text-3xl font-mono text-white">{totalFunded}</p></div>
        <div className="bg-black/40 border border-white/10 p-5 rounded-xl text-center"><p className="text-sm text-gray-400 mb-2">Funds Released</p><p className="text-3xl font-mono text-emerald-400">{metrics["Total Funds Released"] || "₹0"}</p></div>
        <div className="bg-black/40 border border-white/10 p-5 rounded-xl text-center"><p className="text-sm text-gray-400 mb-2">Communities Impacted</p><p className="text-3xl font-mono text-white">{metrics["Communities Impacted"] || 0}</p></div>
      </div>
      <h4 className="text-lg font-semibold text-white mt-8 mb-4">Reporting & Verification</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-black/40 border border-white/10 p-5 rounded-xl text-center"><p className="text-sm text-gray-400 mb-2">Reports Submitted</p><p className="text-3xl font-mono text-white">{reportsSubmitted}</p></div>
        <div className="bg-black/40 border border-white/10 p-5 rounded-xl text-center"><p className="text-sm text-gray-400 mb-2">Completion Rate</p><p className="text-3xl font-mono text-emerald-400">{completionRate}%</p></div>
      </div>
    </div>
  );
}
