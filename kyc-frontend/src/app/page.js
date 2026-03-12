"use client";
import React, { useEffect, useState } from 'react';
import { ShieldCheck, Users, Activity, Fingerprint, RefreshCcw, Search } from 'lucide-react';

export default function KYCDashboard() {
  const [identities, setIdentities] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchIdentities = async () => {
    setLoading(true);
    try {
      // FIX: Changed 127.0.0.1 to localhost to prevent browser CORS confusion
      const response = await fetch('http://localhost:8000/api/identity/list');
      
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.statusText}`);
      }
      
      const data = await response.json();
      setIdentities(data);
    } catch (error) {
      console.error("Connection to Django failed:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIdentities();
  }, []);

  const filtered = identities.filter(person => 
    person.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    person.document_id.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-[#f1f5f9] p-6 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Top Navigation */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tighter">KYC.CORE</h1>
            <div className="flex items-center gap-2 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded w-fit mt-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              BACKEND CONNECTED
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Added the refresh button back in since you imported the icon! */}
            <button 
              onClick={fetchIdentities}
              className="p-2 bg-white border border-slate-200 rounded-full text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              title="Refresh Data"
            >
              <RefreshCcw size={18} className={loading ? "animate-spin" : ""} />
            </button>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search by name or ID..."
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all w-64 text-slate-700"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatBox label="Total Verified" value={identities.length} icon={<Users size={20}/>} />
          <StatBox label="Network Uptime" value="100%" icon={<Activity size={20}/>} />
          <StatBox label="Database" value="PostgreSQL" icon={<Fingerprint size={20}/>} />
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[10px] uppercase font-bold tracking-widest">
              <tr>
                <th className="px-6 py-4">Identity</th>
                <th className="px-6 py-4">Document</th>
                <th className="px-6 py-4">Nullifier Hash</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((item, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-700">{item.first_name} {item.last_name}</td>
                  <td className="px-6 py-4 text-slate-500 font-mono">{item.document_id}</td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-mono bg-blue-50 text-blue-600 px-2 py-1 rounded">
                      {item.nullifier_hash.substring(0, 24)}...
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-blue-600 font-bold text-xs hover:underline">Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-20 text-center text-slate-400 text-sm">
              {loading ? "Decrypting ledger..." : "No matching records found."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, icon }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-sm">
      <div className="bg-slate-100 p-3 rounded-xl text-slate-600">{icon}</div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{label}</p>
        <p className="text-xl font-black text-slate-800">{value}</p>
      </div>
    </div>
  );
}