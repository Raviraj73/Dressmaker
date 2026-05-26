import React, { useState, useEffect } from "react";
import { Database, Circle, CheckCircle2, AlertCircle, Copy, Check, Play, Server, RefreshCw } from "lucide-react";

interface DBStatus {
  configured: boolean;
  connected: boolean;
  url: string | null;
  tablesExist: {
    tailors: boolean;
    orders: boolean;
    logins: boolean;
    app_users: boolean;
  };
  error: string | null;
}

export default function SupabaseDevPanel() {
  const [status, setStatus] = useState<DBStatus>({
    configured: false,
    connected: false,
    url: null,
    tablesExist: { tailors: false, orders: false, logins: false, app_users: false },
    error: null,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [seeding, setSeeding] = useState<boolean>(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [logins, setLogins] = useState<any[]>([]);
  const [loadingLogins, setLoadingLogins] = useState<boolean>(false);
  const [appUsers, setAppUsers] = useState<any[]>([]);
  const [loadingAppUsers, setLoadingAppUsers] = useState<boolean>(false);
  const [activeSubTab, setActiveSubTab] = useState<"users" | "logins">("users");

  const fetchLoginsList = (silent: boolean = false) => {
    if (!silent) setLoadingLogins(true);
    fetch("/api/supabase/logins")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setLogins(data);
        }
        if (!silent) setLoadingLogins(false);
      })
      .catch((err) => {
        console.error("Error fetching logins list:", err);
        if (!silent) setLoadingLogins(false);
      });
  };

  const fetchAppUsersList = (silent: boolean = false) => {
    if (!silent) setLoadingAppUsers(true);
    fetch("/api/supabase/app_users")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAppUsers(data);
        }
        if (!silent) setLoadingAppUsers(false);
      })
      .catch((err) => {
        console.error("Error fetching app users list:", err);
        if (!silent) setLoadingAppUsers(false);
      });
  };

  const checkStatus = (silent: boolean = false) => {
    if (!silent) setLoading(true);
    fetch("/api/supabase/status")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (data && data.tablesExist) {
          setStatus(data);
        } else if (data && data.error) {
          setStatus((prev) => ({
            ...prev,
            error: data.error,
            connected: false,
          }));
        }
        if (!silent) setLoading(false);
      })
      .catch((err) => {
        setStatus((prev) => ({
          ...prev,
          error: "API connection offline: " + (err.message || String(err)),
          connected: false,
        }));
        if (!silent) setLoading(false);
      });
    fetchLoginsList(silent);
    fetchAppUsersList(silent);
  };

  useEffect(() => {
    checkStatus();

    // Automatically update the table views on their own by polling every 4 seconds
    const interval = setInterval(() => {
      checkStatus(true);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const runSeed = () => {
    setSeeding(true);
    setSeedMessage(null);
    fetch("/api/supabase/seed", { method: "POST" })
      .then((res) => res.json())
      .then((data) => {
        setSeeding(false);
        if (data.success) {
          setSeedMessage("SUCCESS! Database seeded with 4 custom tailor records and default order records.");
          checkStatus();
        } else {
          setSeedMessage("FAILED: " + (data.message || "Unknown write error. Ensure table SQL schemas are applied."));
        }
      })
      .catch((err) => {
        setSeeding(false);
        setSeedMessage("FAILED: " + (err.message || String(err)));
      });
  };

  const sqlSchema = `-- ==========================================
-- DRESSMAKER ATELIER SUPABASE SCHEMA DRAFT
-- Run this in your Supabase SQL Editor:
-- ==========================================

-- 1. Create Tailors Table
CREATE TABLE IF NOT EXISTS public.tailors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    specialty TEXT,
    city TEXT,
    rating NUMERIC(3, 2),
    avatar TEXT,
    bio TEXT,
    pricing TEXT,
    supported_styles TEXT[] DEFAULT '{}',
    lat NUMERIC,
    lng NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Row Level Security (RLS) - Enable Read Access
ALTER TABLE public.tailors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access to tailors" ON public.tailors FOR SELECT TO public USING (true);
CREATE POLICY "Allow public inserts to tailors for sample" ON public.tailors FOR INSERT TO public WITH CHECK (true);

-- 2. Create Orders Table  
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    customer_name TEXT,
    tailor_id TEXT REFERENCES public.tailors(id) ON DELETE SET NULL,
    status TEXT NOT NULL,
    total_amount NUMERIC(10, 2),
    fabric TEXT,
    design_notes TEXT,
    delivery_date TEXT,
    measurements JSONB DEFAULT '{}'::jsonb,
    tracking JSONB,
    payment_details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Row Level Security (RLS) - Enable Operations
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public access to orders" ON public.orders FOR ALL TO public USING (true) WITH CHECK (true);

-- 3. Create Logins Table
CREATE TABLE IF NOT EXISTS public.logins (
    id SERIAL PRIMARY KEY,
    email TEXT NOT NULL,
    role TEXT NOT NULL,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Row Level Security (RLS) - Enable Operations
ALTER TABLE public.logins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public access to logins" ON public.logins FOR ALL TO public USING (true) WITH CHECK (true);

-- 4. Create App Users Table
CREATE TABLE IF NOT EXISTS public.app_users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Row Level Security (RLS) - Enable Operations
ALTER TABLE public.app_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public access to app_users" ON public.app_users FOR ALL TO public USING (true) WITH CHECK (true);
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="supabase-dev-panel" className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-2xl transition duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-slate-950 p-4.5 flex items-center justify-between text-left cursor-pointer hover:bg-slate-900/65"
      >
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <span>Supabase Database Management</span>
              {loading ? (
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
              ) : status.connected ? (
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              ) : (
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
              )}
            </h3>
            <p className="text-[10px] text-slate-400 font-mono">
              {loading
                ? "Connecting to proxy..."
                : status.connected
                ? "CONNECTED: PostgreSQL database fully synchronized!"
                : "SANDBOX MODE: Local in-memory cache active"}
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-slate-500 uppercase px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900">
          {isOpen ? "Collapse Panel" : "Expand Console"}
        </span>
      </button>

      {isOpen && (
        <div className="p-5 border-t border-slate-850/60 space-y-5 animate-fade-in text-left">
          {/* Connection Overview Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850/60 space-y-3">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">Connection State</span>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Credentials configured:</span>
                  <span className={status.configured ? "text-emerald-400 font-bold" : "text-amber-500 font-bold"}>
                    {status.configured ? "YES" : "NO"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Database connection:</span>
                  <span className={status.connected ? "text-emerald-400 font-bold" : "text-slate-500 font-bold"}>
                    {status.connected ? "ACTIVE" : "OFFLINE / FALLBACK"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-mono border-t border-slate-850 pt-2 mt-2">
                  <span className="text-slate-400">Tailors Table:</span>
                  <span className={status.tablesExist?.tailors ? "text-emerald-400 font-semibold" : "text-slate-500"}>
                    {status.tablesExist?.tailors ? "PRESENTS" : "MISSING"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Orders Table:</span>
                  <span className={status.tablesExist?.orders ? "text-emerald-400 font-semibold" : "text-slate-500"}>
                    {status.tablesExist?.orders ? "PRESENTS" : "MISSING"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Logins Table:</span>
                  <span className={status.tablesExist?.logins ? "text-emerald-400 font-semibold" : "text-slate-500"}>
                    {status.tablesExist?.logins ? "PRESENTS" : "MISSING"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">App Users Table (Auth):</span>
                  <span className={status.tablesExist?.app_users ? "text-emerald-400 font-semibold" : "text-slate-500"}>
                    {status.tablesExist?.app_users ? "PRESENTS" : "MISSING"}
                  </span>
                </div>
              </div>

              {!status.configured && (
                <div className="bg-amber-500/5 border border-amber-500/15 p-2.5 rounded-lg text-[10.5px] text-amber-200/90 leading-relaxed space-y-1">
                  <div className="flex items-center space-x-1.5 font-bold">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>How to connect your Database:</span>
                  </div>
                  <p>
                    1. Go to your <strong>Supabase Dashboard</strong>.<br />
                    2. Expand <strong>Project Settings &gt; API</strong>.<br />
                    3. Copy <strong>Project URL</strong> and <strong>anon public key</strong>.<br />
                    4. Add <strong>SUPABASE_URL</strong> and <strong>SUPABASE_ANON_KEY</strong> in the AI Studio environment settings!
                  </p>
                </div>
              )}
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850/60 flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">Atelier Database Seeder</span>
                <p className="text-xs text-slate-350 leading-relaxed">
                  Once your tables are constructed in Supabase, click below to automatically load the four master tailoring houses and historical client order files deep into your cloud database.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-850">
                <div className="flex space-x-3">
                  <button
                    onClick={runSeed}
                    disabled={seeding || !status.connected}
                    className="flex-1 py-2 px-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-600 disabled:border-slate-850 font-bold text-xs uppercase tracking-wider text-white rounded-lg transition cursor-pointer flex items-center justify-center space-x-2"
                  >
                    {seeding ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                    <span>{seeding ? "Injecting Records..." : "Auto-Seed Database Store"}</span>
                  </button>
                  <button
                  onClick={() => checkStatus()}
                    className="p-2 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg transition cursor-pointer"
                    title="Refresh connection status"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>

                {seedMessage && (
                  <div className={`p-2.5 rounded-lg text-[10.5px] font-mono leading-relaxed border ${
                    seedMessage.startsWith("SUCCESS") 
                      ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/20" 
                      : "bg-rose-500/5 text-rose-400 border-rose-500/20"
                  }`}>
                    {seedMessage}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tabs for Database Lists */}
          <div className="bg-slate-950 rounded-xl border border-slate-850 overflow-hidden">
            <div className="flex border-b border-slate-850 bg-slate-950/60 p-1">
              <button
                type="button"
                onClick={() => setActiveSubTab("users")}
                className={`flex-1 py-2 px-3 text-center text-[10.5px] font-mono font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer ${
                  activeSubTab === "users"
                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/15"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Registered Users (public.app_users)
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab("logins")}
                className={`flex-1 py-2 px-3 text-center text-[10.5px] font-mono font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer ${
                  activeSubTab === "logins"
                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/15"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Audited Logins History (logins)
              </button>
            </div>

            <div className="p-4.5 space-y-2.5">
              {activeSubTab === "users" ? (
                <>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
                        Database User Ledger Accounts
                      </span>
                    </div>
                    <button 
                      onClick={() => fetchAppUsersList()} 
                      disabled={loadingAppUsers}
                      className="text-[9px] font-mono text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 cursor-pointer"
                      type="button"
                    >
                      <RefreshCw className={`w-3 h-3 ${loadingAppUsers ? 'animate-spin' : ''}`} />
                      <span>Sync Users</span>
                    </button>
                  </div>

                  {appUsers.length === 0 ? (
                    <div className="text-[10.5px] font-mono text-slate-500 text-center py-4">
                      No registered user accounts found. Perform signup or run Auto-Seed.
                    </div>
                  ) : (
                    <div className="overflow-x-auto max-h-48 scrollbar-thin">
                      <table className="w-full text-left text-[11px] font-mono border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="pb-1.5 font-bold pr-2">Registered Email / ID</th>
                            <th className="pb-1.5 font-bold pr-2">Role</th>
                            <th className="pb-1.5 font-bold pr-2">Credentials Password</th>
                            <th className="pb-1.5 font-bold pr-2">Origin Source</th>
                            <th className="pb-1.5 font-bold pr-2 whitespace-nowrap">Created At</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appUsers.map((u, idx) => (
                            <tr key={u.id || idx} className="border-b border-slate-900/60 hover:bg-slate-905/30">
                              <td className="py-2 text-slate-200 font-bold pr-2 truncate max-w-[125px]" title={u.email}>{u.email}</td>
                              <td className="py-2 pr-2">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold border ${
                                  u.role === "admin" 
                                    ? "bg-rose-500/15 border-rose-500/25 text-red-400" 
                                    : u.role === "tailor" 
                                    ? "bg-amber-500/15 border-amber-500/25 text-amber-400" 
                                    : "bg-emerald-500/15 border-emerald-500/25 text-emerald-400"
                                }`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="py-2 text-slate-400 font-medium pr-2 text-[10px] break-all">{u.password || "direct-key"}</td>
                              <td className="py-2 pr-2">
                                <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold border ${
                                  u.source === "Supabase DB"
                                    ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/15"
                                    : "bg-slate-800 text-slate-400 border-slate-750"
                                }`}>
                                  {u.source || "Supabase DB"}
                                </span>
                              </td>
                              <td className="py-2 text-slate-500 text-[10px] whitespace-nowrap">
                                {new Date(u.created_at).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
                        Audited Log History Trails
                      </span>
                    </div>
                    <button 
                      onClick={() => fetchLoginsList()} 
                      disabled={loadingLogins}
                      className="text-[9px] font-mono text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 cursor-pointer"
                      type="button"
                    >
                      <RefreshCw className={`w-3 h-3 ${loadingLogins ? 'animate-spin' : ''}`} />
                      <span>Sync Logins</span>
                    </button>
                  </div>

                  {logins.length === 0 ? (
                    <div className="text-[10.5px] font-mono text-slate-500 text-center py-4">
                      No user logins recorded yet. Authenticate from portal or hit refresh.
                    </div>
                  ) : (
                    <div className="overflow-x-auto max-h-48 scrollbar-thin">
                      <table className="w-full text-left text-[11px] font-mono border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="pb-1.5 font-bold">User Identity / Email</th>
                            <th className="pb-1.5 font-bold">Role Type</th>
                            <th className="pb-1.5 font-bold">Captured Time (Local)</th>
                            <th className="pb-1.5 font-bold hidden sm:table-cell">Client User Agent</th>
                          </tr>
                        </thead>
                        <tbody>
                          {logins.map((login, idx) => (
                            <tr key={login.id || idx} className="border-b border-slate-900/60 hover:bg-slate-900/30">
                              <td className="py-2 text-slate-300 font-medium">{login.email}</td>
                              <td className="py-2">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold border ${
                                  login.role === "admin" 
                                    ? "bg-red-500/15 border-red-500/25 text-red-400" 
                                    : login.role === "tailor" 
                                    ? "bg-amber-500/15 border-amber-500/25 text-amber-500" 
                                    : "bg-emerald-500/15 border-emerald-500/25 text-emerald-400"
                                }`}>
                                  {login.role}
                                </span>
                              </td>
                              <td className="py-2 text-slate-450">
                                {new Date(login.created_at).toLocaleString()}
                              </td>
                              <td className="py-2 text-slate-500 truncate max-w-[125px] hidden sm:table-cell" title={login.user_agent}>
                                {login.user_agent || "unknown"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* SQL Editor Instruction Setup */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">Bootstrap Tables Schema SQL</span>
                <span className="text-[9px] bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850 text-indigo-400 font-mono">PostgreSQL DDL</span>
              </div>
              <button
                onClick={copyToClipboard}
              className="py-1 px-2.5 rounded-lg bg-slate-850 hover:bg-slate-800 border border-slate-805 hover:bg-slate-750 text-[10px] font-mono font-bold text-slate-300 flex items-center space-x-1.5 transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied DDL Code!" : "Copy SQL Script"}</span>
              </button>
            </div>
            <div className="relative">
              <pre className="text-[10px] font-mono text-slate-350 bg-slate-950 p-4.5 rounded-xl border border-slate-850 overflow-x-auto leading-relaxed max-h-56 scrollbar-thin">
                <code>{sqlSchema}</code>
              </pre>
            </div>
            <p className="text-[9.5px] text-slate-500 leading-snug">
              ℹ️ Copy this schema, go to your <strong>Supabase SQL Editor</strong>, paste it, and hit <strong>Run</strong>. This will build the structured PostgreSQL tables that fully wire into this web application.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
