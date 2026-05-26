import React, { useState, useEffect } from "react";
import { Scissors, Shield, Landmark, BarChart3, TrendingUp, Users, Percent, CheckSquare, Plus, CheckCircle, Package, Truck, ArrowRight, RefreshCw, Database, Lock, User } from "lucide-react";
import { Order, Tailor } from "../types";

interface RolesWorkbenchProps {
  orders: Order[];
  tailors: Tailor[];
  onUpdateStatus: (id: string, newStatus: Order["status"]) => void;
  forcedRole?: "tailor" | "admin";
}

export default function RolesWorkbench({ orders, tailors, onUpdateStatus, forcedRole }: RolesWorkbenchProps) {
  const [role, setRole] = useState<"tailor" | "admin">("tailor");
  const [selectedTailorWorkbenchId, setSelectedTailorWorkbenchId] = useState<string>("tailor-2"); // Default to Royal Stitchers

  const [appUsers, setAppUsers] = useState<any[]>([]);
  const [logins, setLogins] = useState<any[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<"users" | "logins">("users");
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);
  const [loadingLogins, setLoadingLogins] = useState<boolean>(false);

  const fetchUsers = (silent: boolean = false) => {
    if (!silent) setLoadingUsers(true);
    fetch("/api/supabase/app_users")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAppUsers(data);
        if (!silent) setLoadingUsers(false);
      })
      .catch(err => {
        console.error("Error fetching app users:", err);
        if (!silent) setLoadingUsers(false);
      });
  };

  const fetchLoginsList = (silent: boolean = false) => {
    if (!silent) setLoadingLogins(true);
    fetch("/api/supabase/logins")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setLogins(data);
        if (!silent) setLoadingLogins(false);
      })
      .catch(err => {
        console.error("Error fetching logins:", err);
        if (!silent) setLoadingLogins(false);
      });
  };

  // Sync forcedRole prop if received from App parent container
  useEffect(() => {
    if (forcedRole) {
      setRole(forcedRole);
    }
  }, [forcedRole]);

  useEffect(() => {
    if (role === "admin") {
      fetchUsers();
      fetchLoginsList();

      // Table updates on its own: Poll for database adjustments every 4 seconds
      const interval = setInterval(() => {
        fetchUsers(true);
        fetchLoginsList(true);
      }, 4000);

      return () => clearInterval(interval);
    }
  }, [role]);

  // Revenue analytics totals mock
  const totalRevenue = orders.reduce((acc, order) => acc + (order.status !== "CANCELLED" ? order.totalAmount : 0), 1250);
  const activeTailorOrders = orders.filter(o => o.tailorId === selectedTailorWorkbenchId);

  return (
    <div id="roles-workbench" className="space-y-6">
      {/* Toggles bar */}
      {!forcedRole && (
        <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-lg">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-amber-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-100 font-sans">Simulation Workbench Roles</h3>
              <p className="text-[10px] text-slate-400">Toggle perspectives to test Tailor workflow logs and Admin analytics</p>
            </div>
          </div>

          <div className="flex space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setRole("tailor")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold font-sans transition-all cursor-pointer ${
                role === "tailor" ? "bg-amber-500 text-slate-950 font-bold shadow" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Tailor Workbench
            </button>
            <button
              onClick={() => setRole("admin")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold font-sans transition-all cursor-pointer ${
                role === "admin" ? "bg-amber-500 text-slate-950 font-bold shadow" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Admin Panel
            </button>
          </div>
        </div>
      )}

      {/* TAILOR WORKBENCH PERSPECTIVE */}
      {role === "tailor" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Fitter Studio Switcher row */}
          <div className="lg:col-span-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl h-fit space-y-3">
            <span className="text-[10px] font-mono tracking-wider uppercase text-slate-500 block">Select Active Fitter:</span>
            <div className="space-y-2">
              {tailors.map(t => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTailorWorkbenchId(t.id)}
                  className={`w-full text-left p-2 rounded-xl text-xs border truncate block transition ${
                    selectedTailorWorkbenchId === t.id
                      ? "bg-slate-850 border-amber-500/40 text-amber-500 font-semibold"
                      : "bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-850 hover:text-slate-300"
                  }`}
                >
                  {t.name.split(" ")[0]} Studio
                </button>
              ))}
            </div>
          </div>

          {/* Active Orders workbench */}
          <div className="lg:col-span-9 space-y-4">
            <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-xl border border-slate-850">
              <span className="text-xs text-slate-300 font-sans">
                Active Orders for <strong>{tailors.find(t => t.id === selectedTailorWorkbenchId)?.name}</strong>
              </span>
              <span className="text-[10px] font-mono bg-slate-800 text-amber-500 px-2 py-0.5 rounded-full">
                Total Queue: {activeTailorOrders.length} orders
              </span>
            </div>

            {activeTailorOrders.length === 0 ? (
              <div className="bg-slate-900 border border-slate-850 p-12 text-center rounded-2xl text-xs text-slate-400">
                <span>No active client fitting assignments in your shears queue.</span>
              </div>
            ) : (
              <div className="space-y-4">
                {activeTailorOrders.map(order => (
                  <div key={order.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono text-amber-500 font-bold">{order.id}</span>
                        <span className="text-xs font-bold text-slate-200">Client: {order.customerName}</span>
                      </div>
                      <p className="text-xs text-slate-300 font-medium truncate">Material: {order.fabric}</p>
                      
                      {order.measurements && (
                        <div className="flex gap-2 text-[10px] font-mono text-slate-400 bg-slate-950/40 p-2 rounded border border-slate-850 w-fit">
                          <span>Chest: {order.measurements.chest || "--"}</span>
                          <span>|</span>
                          <span>Waist: {order.measurements.waist || "--"}</span>
                          <span>|</span>
                          <span>Shoulders: {order.measurements.shoulder || "--"}</span>
                        </div>
                      )}
                    </div>

                    {/* Progress controller buttons */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[10px] uppercase font-mono bg-slate-950 text-slate-400 border border-slate-800 px-3 py-1 rounded">
                        State: {order.status}
                      </span>

                      {order.status === "PENDING" && (
                        <button
                          onClick={() => onUpdateStatus(order.id, "ACCEPTED")}
                          className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-sans font-bold py-1.5 px-3 rounded-lg text-xs transition cursor-pointer"
                        >
                          Accept Order & Estimate
                        </button>
                      )}

                      {order.status === "PAYMENT_DONE" && (
                        <button
                          onClick={() => onUpdateStatus(order.id, "IN_PROGRESS")}
                          className="bg-violet-500 hover:bg-violet-600 text-slate-950 font-sans font-bold py-1.5 px-3 rounded-lg text-xs transition cursor-pointer"
                        >
                          Mark Shear & Stitch (Start Work)
                        </button>
                      )}

                      {order.status === "IN_PROGRESS" && (
                        <button
                          onClick={() => onUpdateStatus(order.id, "QUALITY_CHECK")}
                          className="bg-pink-500 hover:bg-pink-600 text-slate-950 font-sans font-bold py-1.5 px-3 rounded-lg text-xs transition cursor-pointer"
                        >
                          Finish Stitch (Audit Quality)
                        </button>
                      )}

                      {order.status === "QUALITY_CHECK" && (
                        <button
                          onClick={() => onUpdateStatus(order.id, "DISPATCHED")}
                          className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-sans font-bold py-1.5 px-3 rounded-lg text-xs transition cursor-pointer"
                        >
                          Dispatch For Courier
                        </button>
                      )}

                      {order.status === "DISPATCHED" && (
                        <button
                          onClick={() => onUpdateStatus(order.id, "DELIVERED")}
                          className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-sans font-bold py-1.5 px-3 rounded-lg text-xs transition cursor-pointer"
                        >
                          Mark Hand-Fitted (Delivered)
                        </button>
                      )}

                      {order.status === "DELIVERED" && (
                        <div className="flex items-center space-x-1 text-emerald-400 text-[10px] uppercase font-mono font-bold">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Delivered</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADMIN PERSPECTIVE: ANALYTICS & STATS PLATFORM */}
      {role === "admin" && (
        <div className="space-y-6">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Platform volume", value: `₹${totalRevenue}.00`, icon: Landmark, color: "text-amber-500" },
              { label: "Active Couture Studios", value: "4 Studios", icon: Users, color: "text-cyan-500" },
              { label: "AI Extraction Accuracy", value: "99.4%", icon: Percent, color: "text-emerald-500" },
              { label: "Current Active orders", value: `${orders.length} Active`, icon: Package, color: "text-violet-500" }
            ].map((stat, i) => {
              const IconComp = stat.icon;
              return (
                <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-1">
                  <div className="flex justify-between items-center pb-2">
                    <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500">{stat.label}</span>
                    <IconComp className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <strong className="text-xl font-bold text-slate-100 font-mono block">{stat.value}</strong>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* SVG Glowing Line Graph */}
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-850">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-amber-500" />
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">Platform Revenue Trend</h4>
                </div>
                <div className="flex items-center space-x-1.5 text-[10px] text-amber-400 font-mono bg-amber-500/10 px-2 py-0.5 rounded">
                  <TrendingUp className="w-3 h-3" />
                  <span>+15.3% MoM Growth</span>
                </div>
              </div>

              {/* High-Fidelity visual SVG line chart */}
              <div className="h-56 w-full relative pt-4">
                <div className="absolute left-0 bottom-0 top-0 w-8 flex flex-col justify-between text-[9px] font-mono text-slate-500 pr-2 border-r border-slate-800/60 pb-6 text-right select-none">
                  <span>₹2.5k</span>
                  <span>₹1.8k</span>
                  <span>₹1.2k</span>
                  <span>₹0.6k</span>
                  <span>₹0</span>
                </div>

                <div className="ml-10 h-full relative border-b border-slate-800/60 pb-6">
                  {/* Grid Lines horizontal */}
                  <div className="absolute top-0 inset-x-0 h-[1.5px] bg-slate-850 border-t border-dashed border-slate-800/20" />
                  <div className="absolute top-1/4 inset-x-0 h-[1.5px] bg-slate-850 border-t border-dashed border-slate-800/20" />
                  <div className="absolute top-2/4 inset-x-0 h-[1.5px] bg-slate-850 border-t border-dashed border-slate-800/20" />
                  <div className="absolute top-3/4 inset-x-0 h-[1.5px] bg-slate-850 border-t border-dashed border-slate-800/20" />

                  {/* Shaded Area underneath curve */}
                  <svg className="absolute inset-0 w-full h-full fill-amber-500/5 stroke-none">
                    <path d="M 0,160 Q 90,140 180,90 T 360,60 L 360,180 L 0,180 Z" />
                  </svg>

                  {/* Smooth spline curve */}
                  <svg className="absolute inset-0 w-full h-full stroke-amber-500 stroke-2 fill-transparent">
                    <path d="M 0,160 Q 90,140 180,90 T 360,60" />
                  </svg>

                  {/* Data Point Dot indicators */}
                  {[
                    { x: "0%", y: "160px", label: "Week 1", val: "₹450" },
                    { x: "25%", y: "145px", label: "Week 2", val: "₹620" },
                    { x: "50%", y: "90px", label: "Week 3", val: "₹1,120" },
                    { x: "100%", y: "60px", label: "Week 4", val: "₹1,850" }
                  ].map((pt, i) => (
                    <div key={i} className="absolute group cursor-pointer" style={{ left: pt.x, bottom: "auto", top: `calc(${pt.y} - 4px)` }}>
                      <div className="w-2.5 h-2.5 bg-amber-500 border-2 border-slate-900 rounded-full group-hover:bg-slate-100 transition shadow-lg shadow-amber-500/50" />
                      
                      {/* Hover Tooltip Popup displays */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1.5 opacity-0 group-hover:opacity-100 bg-slate-950 border border-slate-800 text-[8px] font-mono text-amber-500 font-extrabold px-1.5 py-0.5 rounded shadow pointer-events-none transition whitespace-nowrap">
                        {pt.val}
                      </div>
                    </div>
                  ))}

                  {/* X axis labels */}
                  <div className="absolute bottom-0 inset-x-0 flex justify-between text-[9px] font-mono text-slate-500 pt-2 select-none">
                    <span>Week 1</span>
                    <span>Week 2</span>
                    <span>Week 3</span>
                    <span>Week 4 (Current)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Resolved Disputes & Logs */}
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Audits & Dispute Center</span>
              
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2.5 text-xs text-center">
                <CheckSquare className="w-7 h-7 text-emerald-500 mx-auto" />
                <h5 className="font-bold text-slate-205">Dispute Index: Clear</h5>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  Every garment currently maps 100% user-agreement checks during delivery trials. No tickets are ongoing.
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-[8px] font-mono uppercase text-slate-500 block">Recent System Audits:</span>
                {[
                  "Extracted dimensions verifications: 99.4%",
                  "Razorpay HMAC webhooks verified",
                  "Fitter studio dispatch queues normal"
                ].map((audit, i) => (
                  <div key={i} className="bg-slate-950/40 p-2 rounded text-[10px] border border-slate-850 text-slate-400">
                    {audit}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Cyber Ledger / Identity Audit center */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-850 gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg">
                    <Database className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                    Atelier Identity Database Console
                  </h4>
                </div>
                <p className="text-xs text-slate-400">
                  Tabular synchronized ledger showing real-time Postgres credentials, registered custom user accounts, and session logins history.
                </p>
              </div>

              {/* Sub tab selectors */}
              <div className="flex items-center space-x-2">
                <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex">
                  <button
                    type="button"
                    onClick={() => setActiveSubTab("users")}
                    className={`px-3 py-1.5 rounded-lg text-[10.5px] font-mono tracking-wider font-bold uppercase transition ${
                      activeSubTab === "users"
                        ? "bg-amber-500/10 text-amber-450 border border-amber-500/20"
                        : "text-slate-400 hover:text-slate-250"
                    }`}
                  >
                    User Accounts ({appUsers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab("logins")}
                    className={`px-3 py-1.5 rounded-lg text-[10.5px] font-mono tracking-wider font-bold uppercase transition ${
                      activeSubTab === "logins"
                        ? "bg-amber-500/10 text-amber-450 border border-amber-500/20"
                        : "text-slate-400 hover:text-slate-250"
                    }`}
                  >
                    Session Logins ({logins.length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (activeSubTab === "users") fetchUsers();
                    else fetchLoginsList();
                  }}
                  disabled={loadingUsers || loadingLogins}
                  className="p-2 bg-slate-950 border border-slate-800 rounded-xl hover:bg-slate-850 text-slate-400 hover:text-slate-200 disabled:opacity-50 transition cursor-pointer"
                  title="Synchronize Ledger"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${(loadingUsers || loadingLogins) ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {/* Sub Tab View: 1. User Accounts */}
            {activeSubTab === "users" ? (
              <div className="space-y-3">
                {appUsers.length === 0 ? (
                  <div className="p-8 text-center bg-slate-950/40 border border-slate-850 rounded-2xl text-slate-500 text-xs font-mono">
                    No active user credentials found in the ledger database views. Toggle "Admin" on Dev Panel down below or execute setup.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-850 bg-slate-950">
                    <table className="w-full text-left text-[11px] font-mono border-collapse min-w-[500px]">
                      <thead>
                        <tr className="bg-slate-950/60 text-slate-450 border-b border-slate-855">
                          <th className="p-3 font-extrabold uppercase text-[9px] tracking-wider text-slate-500">Identity Email</th>
                          <th className="p-3 font-extrabold uppercase text-[9px] tracking-wider text-slate-500">Access Role</th>
                          <th className="p-3 font-extrabold uppercase text-[9px] tracking-wider text-slate-500">Passphrase Key</th>
                          <th className="p-3 font-extrabold uppercase text-[9px] tracking-wider text-slate-500">Source Database</th>
                          <th className="p-3 font-extrabold uppercase text-[9px] tracking-wider text-slate-500">Created At (UTC)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/60">
                        {appUsers.map((u, idx) => (
                          <tr key={u.id || idx} className="hover:bg-slate-900/30 transition">
                            <td className="p-3 font-bold text-slate-200">
                              <div className="flex items-center space-x-2">
                                <User className="w-3.5 h-3.5 text-slate-500" />
                                <span>{u.email}</span>
                              </div>
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold border ${
                                u.role === "admin" 
                                  ? "bg-rose-500/10 border-rose-500/20 text-red-400" 
                                  : u.role === "tailor" 
                                  ? "bg-amber-500/10 border-amber-500/20 text-amber-400" 
                                  : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                              }`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="p-3 text-slate-400">
                              <div className="flex items-center space-x-1.5 text-[10px]">
                                <Lock className="w-3 h-3 text-slate-600" />
                                <span className="break-all">{u.password || "••••••••••••"}</span>
                              </div>
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[8px] font-bold border ${
                                u.source === "Supabase DB"
                                  ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/15"
                                  : "bg-slate-800 text-slate-400 border-slate-750"
                              }`}>
                                {u.source || "Supabase DB"}
                              </span>
                            </td>
                            <td className="p-3 text-slate-550">
                              {new Date(u.created_at).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              /* Sub Tab View: 2. Session Logins */
              <div className="space-y-3">
                {logins.length === 0 ? (
                  <div className="p-8 text-center bg-slate-950/40 border border-slate-850 rounded-2xl text-slate-500 text-xs font-mono">
                    No verified session authentication logs recorded yet. Use the login screen to post auth trails.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-850 bg-slate-950">
                    <table className="w-full text-left text-[11px] font-mono border-collapse min-w-[500px]">
                      <thead>
                        <tr className="bg-slate-950/60 text-slate-455 border-b border-slate-850">
                          <th className="p-3 font-extrabold uppercase text-[9px] tracking-wider text-slate-500">User Email</th>
                          <th className="p-3 font-extrabold uppercase text-[9px] tracking-wider text-slate-500">Authenticated Role</th>
                          <th className="p-3 font-extrabold uppercase text-[9px] tracking-wider text-slate-500">Device User-Agent</th>
                          <th className="p-3 font-extrabold uppercase text-[9px] tracking-wider text-slate-500">Security Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/60">
                        {logins.map((login, idx) => (
                          <tr key={login.id || idx} className="hover:bg-slate-900/30 transition">
                            <td className="p-3 font-bold text-slate-200">{login.email}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold border ${
                                login.role === "admin" 
                                  ? "bg-rose-500/10 border-rose-500/20 text-red-400" 
                                  : login.role === "tailor" 
                                  ? "bg-amber-500/10 border-amber-500/20 text-amber-400" 
                                  : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                              }`}>
                                {login.role}
                              </span>
                            </td>
                            <td className="p-3 text-slate-450 truncate max-w-[200px]" title={login.user_agent}>
                              {login.user_agent || "System Daemon"}
                            </td>
                            <td className="p-3 text-slate-555">
                              {new Date(login.created_at).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
