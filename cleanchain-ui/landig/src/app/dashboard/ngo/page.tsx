'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/services/api';
import { FileUp, Leaf, Activity, Wallet, Upload, Loader2, CheckCircle2 } from 'lucide-react';

type Tab = 'profile' | 'create' | 'list' | 'exec' | 'proof' | 'fund';

export default function NGODashboard() {
  const { user_id, user_name } = useAuthStore();
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  
  // Data States
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'list' || activeTab === 'exec' || activeTab === 'fund' || activeTab === 'proof') {
      fetchCampaigns();
    }
  }, [activeTab]);

  const fetchCampaigns = async () => {
    try {
      const res = await api.get(`/campaigns/ngo/${user_id}`);
      setCampaigns(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'profile', label: 'Blockchain Profile', icon: Wallet },
    { id: 'create', label: 'Create Proposal', icon: FileUp },
    { id: 'list', label: 'My Campaigns', icon: Leaf },
    { id: 'exec', label: 'Execution', icon: Activity },
    { id: 'proof', label: 'Impact Proof', icon: Upload },
    { id: 'fund', label: 'Funding', icon: Wallet },
  ];

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">NGO Portal</h1>
          <p className="text-emerald-400">Empowering environmental impact through verified cleanup campaigns.</p>
        </div>
      </div>

      {/* Tabs Navigation */}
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

      {/* Content Area */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 min-h-[500px]">
        {activeTab === 'profile' && <ProfileTab userId={user_id} />}
        {activeTab === 'create' && <CreateProposalTab userId={user_id} userName={user_name} />}
        {activeTab === 'list' && <CampaignsListTab campaigns={campaigns} />}
        {activeTab === 'exec' && <ExecutionTab campaigns={campaigns} />}
        {activeTab === 'proof' && <ImpactProofTab campaigns={campaigns} userId={user_id} />}
        {activeTab === 'fund' && <FundingTab campaigns={campaigns} />}
      </div>
    </div>
  );
}

// Subcomponents for each tab
function ProfileTab({ userId }: { userId: string | null }) {
  const [wallet, setWallet] = useState('');
  const [ngoName, setNgoName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!wallet || !ngoName) return alert('Please enter NGO Name and Wallet Address');
    setLoading(true);
    try {
      await api.post('/users/blockchain-register', { user_id: userId, wallet, ngo_name: ngoName });
      alert('🚀 NGO Registered on Blockchain Successfully!');
    } catch (e) {
      alert('Failed to register on blockchain');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-4">
      <h3 className="text-xl font-semibold mb-4 text-white">Register NGO on Blockchain</h3>
      <p className="text-sm text-yellow-500 bg-yellow-500/10 p-3 rounded border border-yellow-500/20 mb-4">
        (Note: Client-side web3 transactions require provider injection like MetaMask. API fallback placeholder implemented.)
      </p>
      <div>
        <label className="text-sm text-gray-400">NGO Name</label>
        <input type="text" value={ngoName} onChange={(e) => setNgoName(e.target.value)} className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2.5 text-white" />
      </div>
      <div>
        <label className="text-sm text-gray-400">Wallet Address (0x...)</label>
        <input type="text" value={wallet} onChange={(e) => setWallet(e.target.value)} className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2.5 text-white" />
      </div>
      <button 
        disabled={loading}
        onClick={handleRegister} 
        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 rounded-lg mt-4 transition flex justify-center items-center gap-2"
      >
        {loading ? <Loader2 className="animate-spin" size={20} /> : '🚀 Register NGO on Blockchain'}
      </button>
    </div>
  );
}

function CreateProposalTab({ userId, userName }: { userId: string | null; userName: string | null }) {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [volunteers, setVolunteers] = useState(0);
  const [wasteType, setWasteType] = useState('Plastic');
  const [budget, setBudget] = useState(0);
  const [desc, setDesc] = useState('');
  const [status, setStatus] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ngo_id: userId,
        ngo_name: userName,
        title, location, date, volunteers: Number(volunteers), waste_type: wasteType, description: desc, funding_goal: Number(budget)
      };
      const res = await api.post('/campaigns/create', payload);
      setStatus({ type: 'success', msg: `Campaign submitted! ID: ${res.data.campaign_id}` });
    } catch (err: any) {
      setStatus({ type: 'error', msg: err.response?.data?.detail || 'Failed to create campaign' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-4">
      <h3 className="text-xl font-semibold mb-4 text-white">Create New Campaign</h3>
      {status && (
        <div className={`p-3 rounded border ${status.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-red-500/10 border-red-500/50 text-red-500'}`}>
          {status.msg}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <div><label className="text-sm text-gray-400">Campaign Title</label><input required value={title} onChange={(e)=>setTitle(e.target.value)} type="text" className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2 text-white" /></div>
        <div><label className="text-sm text-gray-400">Location</label><input required value={location} onChange={(e)=>setLocation(e.target.value)} type="text" className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2 text-white" /></div>
        <div><label className="text-sm text-gray-400">Date</label><input required value={date} onChange={(e)=>setDate(e.target.value)} type="date" className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2 text-white [color-scheme:dark]" /></div>
        <div><label className="text-sm text-gray-400">Volunteers</label><input required value={volunteers} onChange={(e)=>setVolunteers(Number(e.target.value))} type="number" min="0" className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2 text-white" /></div>
        <div>
          <label className="text-sm text-gray-400">Waste Type</label>
          <select value={wasteType} onChange={(e)=>setWasteType(e.target.value)} className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2 text-white">
            <option>Plastic</option><option>Organic</option><option>Mixed</option>
          </select>
        </div>
        <div><label className="text-sm text-gray-400">Budget (INR)</label><input required value={budget} onChange={(e)=>setBudget(Number(e.target.value))} type="number" min="0" className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2 text-white" /></div>
      </div>
      <div>
        <label className="text-sm text-gray-400">Description</label>
        <textarea required value={desc} onChange={(e)=>setDesc(e.target.value)} rows={3} className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2 text-white" />
      </div>
      <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 rounded-lg mt-4 transition">
        📤 Submit Campaign Proposal
      </button>
    </form>
  );
}

function CampaignsListTab({ campaigns }: { campaigns: any[] }) {
  if (!campaigns.length) return <div className="text-gray-400 text-center py-10">No campaigns found.</div>;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {campaigns.map(c => (
        <div key={c.campaign_id} className="bg-black/40 border border-white/10 p-5 rounded-xl space-y-2">
          <div className="flex justify-between items-start">
            <h4 className="font-semibold text-lg text-white">{c.title}</h4>
            <span className="text-xs bg-white/10 px-2 py-1 rounded text-gray-300">{c.campaign_id}</span>
          </div>
          <p className="text-sm text-gray-400">📍 {c.location} &nbsp;|&nbsp; 📅 {c.date}</p>
          <div className="pt-3">
            {!c.approved_by_admin ? <span className="text-sm text-yellow-500">Awaiting Admin Approval</span> : 
             !c.accepted_by_corporate ? <span className="text-sm text-blue-400">Awaiting Corporate Funding</span> : 
             <span className="text-sm text-emerald-400 flex items-center gap-1"><CheckCircle2 size={16}/> Funded & Active</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

function ExecutionTab({ campaigns }: { campaigns: any[] }) {
  const active = campaigns.filter(c => c.accepted_by_corporate);
  const [fundingStats, setFundingStats] = useState<Record<string, any>>({});
  
  useEffect(() => {
    active.forEach(async (c) => {
      try {
        const res = await api.get(`/funding/status/${c.campaign_id}`);
        setFundingStats(prev => ({ ...prev, [c.campaign_id]: res.data }));
      } catch (e) {}
    });
  }, [campaigns]);

  if (!active.length) return <div className="text-gray-400 text-center py-10">No active funded campaigns yet.</div>;
  
  return (
    <div className="space-y-6">
      {active.map(c => {
        const f = fundingStats[c.campaign_id];
        const released = f?.released_amount_inr || 0;
        const locked = f?.locked_amount_inr || 0;
        const goal = c.funding_goal || 0;
        const progress = goal > 0 ? Math.min(100, (released / goal) * 100) : 0;

        return (
          <div key={c.campaign_id} className="bg-black/40 border border-white/10 p-5 rounded-xl">
            <h4 className="font-semibold text-lg text-white mb-1">{c.title}</h4>
            <p className="text-xs text-gray-400 mb-4">{c.campaign_id}</p>
            <div className="grid grid-cols-3 gap-4 mb-4">
               <div className="bg-white/5 p-3 rounded-lg"><p className="text-xs text-gray-400">Goal (INR)</p><p className="text-lg font-mono">₹{goal.toLocaleString()}</p></div>
               <div className="bg-white/5 p-3 rounded-lg"><p className="text-xs text-gray-400">Escrow</p><p className="text-lg font-mono">₹{locked.toLocaleString()}</p></div>
               <div className="bg-white/5 p-3 rounded-lg"><p className="text-xs text-gray-400">Released</p><p className="text-lg font-mono text-emerald-400">₹{released.toLocaleString()}</p></div>
            </div>
            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${progress}%` }}></div>
            </div>
            <p className="text-sm text-gray-400">Status: <strong className="text-white">{f?.status || 'Pending'}</strong></p>
          </div>
        )
      })}
    </div>
  );
}

function ImpactProofTab({ campaigns, userId }: { campaigns: any[], userId: string | null }) {
  const valid = campaigns.filter(c => c.accepted_by_corporate);
  const [selectedId, setSelectedId] = useState(valid[0]?.campaign_id || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  // In Next.js, handling files requires formData and a Next.js API route to save to uploads/
  const [beforeImg, setBeforeImg] = useState<File | null>(null);
  const [afterImg, setAfterImg] = useState<File | null>(null);

  const handleVerify = async () => {
    if (!beforeImg || !afterImg) return alert('Upload both images');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('before_image', beforeImg);
      formData.append('after_image', afterImg);
      
      // Post directly to FastAPI — Next.js proxy can fail with multipart/form-data
      const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${backendUrl}/verify-cleanup`, {
        method: 'POST',
        body: formData,
        // Do NOT set Content-Type — browser must set it automatically with boundary
      });
      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(errBody);
      }
      const yoloResult = await res.json();
      setResult(yoloResult);

      const analysisText = `Campaign ID: ${selectedId}\nWaste Removed: ${yoloResult.removed_objects} items / approx ${(yoloResult.removed_objects * 2.5).toFixed(1)}kg\nCleanliness Score: ${yoloResult.cleanup_score}%\nStatus: ${yoloResult.status || 'Verified'}`;

      const payload = {
        campaign_id: selectedId,
        ngo_id: userId,
        analysis: analysisText,
        before_image_url: yoloResult.before_image_url,
        after_image_url: yoloResult.after_image_url,
        before_objects: yoloResult.before_objects,
        after_objects: yoloResult.after_objects,
        cleanup_score: yoloResult.cleanup_score
      };
      await api.post('/impact-reports/create', payload);
    } catch (err: any) {
      console.error('Impact record failed:', err);
      alert('Verification failed: ' + (err.response?.data?.detail || err.message));
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h3 className="text-xl font-semibold text-white">Impact Verification</h3>
      <div>
        <label className="text-sm text-gray-400">Select Campaign</label>
        <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="w-full mt-1 bg-black/50 border border-white/10 rounded-lg p-2.5 text-white">
          {valid.map(c => <option key={c.campaign_id} value={c.campaign_id}>{c.title}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 border border-dashed border-white/20 flex flex-col items-center justify-center rounded-lg bg-black/20 hover:bg-black/40 transition">
          <input type="file" onChange={(e) => setBeforeImg(e.target.files?.[0] || null)} className="hidden" id="before-upload" />
          <label htmlFor="before-upload" className="cursor-pointer text-sm text-emerald-400 flex flex-col items-center gap-2">
            <Upload size={20} />
            {beforeImg ? beforeImg.name : 'Upload BEFORE Image'}
          </label>
        </div>
        <div className="p-4 border border-dashed border-white/20 flex flex-col items-center justify-center rounded-lg bg-black/20 hover:bg-black/40 transition">
          <input type="file" onChange={(e) => setAfterImg(e.target.files?.[0] || null)} className="hidden" id="after-upload" />
          <label htmlFor="after-upload" className="cursor-pointer text-sm text-emerald-400 flex flex-col items-center gap-2">
            <Upload size={20} />
            {afterImg ? afterImg.name : 'Upload AFTER Image'}
          </label>
        </div>
      </div>

      <button disabled={loading} onClick={handleVerify} className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium py-3 rounded-lg flex justify-center items-center gap-2">
        {loading ? <Loader2 className="animate-spin" /> : '🤖 Run AI Analysis & Verify'}
      </button>

      {result && (
        <div className="space-y-6">
          <div className="bg-emerald-500/10 border border-emerald-500/30 p-5 rounded-xl space-y-4">
            <h4 className="text-emerald-400 font-semibold flex items-center gap-2"><CheckCircle2/> AI Impact Analysis Complete</h4>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-black/40 p-4 rounded-lg border border-white/5"><p className="text-xs text-emerald-400 font-bold tracking-widest uppercase mb-1">Before</p><p className="text-3xl font-bold text-white leading-none">{result.before_objects}</p></div>
              <div className="bg-black/40 p-4 rounded-lg border border-white/5"><p className="text-xs text-emerald-400 font-bold tracking-widest uppercase mb-1">After</p><p className="text-3xl font-bold text-white leading-none">{result.after_objects}</p></div>
              <div className="bg-black/40 p-4 rounded-lg border border-white/5"><p className="text-xs text-emerald-400 font-bold tracking-widest uppercase mb-1">Removed</p><p className="text-3xl font-bold text-white leading-none">{result.removed_objects}</p></div>
              <div className="bg-black/40 p-4 rounded-lg border border-white/5"><p className="text-xs text-emerald-400 font-bold tracking-widest uppercase mb-1">Cleanup Score</p><p className="text-3xl font-bold text-white leading-none">{result.cleanup_score}%</p></div>
            </div>
          </div>

          {(result.before_image_url || result.after_image_url) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <p className="text-sm text-emerald-400 font-semibold mb-2">Status: Verified</p>
                {result.before_image_url && <img src={result.before_image_url} alt="Before" className="w-full rounded-lg border border-white/10" />}
                <p className="text-xs text-center mt-2 text-gray-400 tracking-wider">Before — {result.before_objects} objects detected</p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-2 invisible font-semibold">Spacer</p>
                {result.after_image_url && <img src={result.after_image_url} alt="After" className="w-full rounded-lg border border-white/10" />}
                <p className="text-xs text-center mt-2 text-gray-400 tracking-wider">After — {result.after_objects} objects detected</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FundingTab({ campaigns }: { campaigns: any[] }) {
  if (!campaigns.length) return <div className="text-gray-400 text-center py-10">No funding data available.</div>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm text-gray-300">
        <thead className="bg-white/5 text-gray-400">
          <tr>
            <th className="p-4 rounded-tl-lg">Campaign ID</th>
            <th className="p-4">Title</th>
            <th className="p-4">Goal (INR)</th>
            <th className="p-4 rounded-tr-lg">Funded</th>
          </tr>
        </thead>
        <tbody>
          {campaigns.map(c => (
            <tr key={c.campaign_id} className="border-b border-white/5 hover:bg-white/5 transition">
              <td className="p-4 font-mono">{c.campaign_id}</td>
              <td className="p-4 text-white">{c.title}</td>
              <td className="p-4">₹{c.funding_goal?.toLocaleString()}</td>
              <td className="p-4">{c.accepted_by_corporate ? <span className="text-emerald-400">Yes</span> : <span className="text-yellow-500">No</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
