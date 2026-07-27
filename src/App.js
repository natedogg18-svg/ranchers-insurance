import React, { useState, useEffect } from "react";

const JSONBIN_KEY    = '$2a$10$OSoomFO5dhxKFJfcKKC/eeFWFb16LlMg7dMrvKcaHpDTTyYMMylIu';
const JSONBIN_BIN_ID = '6a33ce2ff5f4af5e2907fa2d';

async function loadPoliciesFromBin() {
  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}/latest`, {
      headers: { 'X-Master-Key': JSONBIN_KEY }
    });
    const json = await res.json();
    const rec = json.record || json;
    return rec.policies || null;
  } catch(e) { return null; }
}

async function savePoliciesToBin(policies) {
  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}/latest`, {
      headers: { 'X-Master-Key': JSONBIN_KEY }
    });
    const json = await res.json();
    const existing = json.record || json;
    await fetch(`https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Master-Key': JSONBIN_KEY },
      body: JSON.stringify({ ...existing, policies }),
    });
  } catch(e) { console.error('Failed to save to JSONBin', e); }
}

const BRAND = {
  name: "Ranchers Insurance Group",
  short: "Ranchers",
  tagline: "Protecting What You've Built",
  logo: "🤠",
  accent: "#92400E",
  accentLight: "#FEF3C7",
  accentMid: "#D97706",
  dark: "#1C1009",
  nav: "#2D1B0E",
  green: "#3F6212",
};

const POLICIES = [
  { id:"RIG-TX-001", client:"Marcus & Lena Whitfield", email:"m.whitfield@email.com", type:"HO-3",  premium:"$2,340/yr", dwelling:"$485,000", liability:"$300,000", deductible:"$2,500", renewal:"2026-06-29", status:"Active" },
  { id:"RIG-TX-002", client:"Patricia Nguyen",          email:"p.nguyen@email.com",   type:"HO-3",  premium:"$1,890/yr", dwelling:"$320,000", liability:"$300,000", deductible:"$1,500", renewal:"2026-07-15", status:"Active" },
  { id:"RIG-TX-003", client:"Derek & Sonya Okafor",     email:"d.okafor@email.com",   type:"HO-3",  premium:"$3,120/yr", dwelling:"$620,000", liability:"$500,000", deductible:"$5,000", renewal:"2026-06-22", status:"Urgent" },
  { id:"RIG-TX-004", client:"James Kowalski",           email:"j.kowalski@email.com", type:"HO-3",  premium:"$1,640/yr", dwelling:"$275,000", liability:"$300,000", deductible:"$2,000", renewal:"2026-08-01", status:"Active" },
  { id:"RIG-TX-005", client:"Aaliyah Freeman",          email:"a.freeman@email.com",  type:"HO-3",  premium:"$2,780/yr", dwelling:"$510,000", liability:"$500,000", deductible:"$3,000", renewal:"2026-06-20", status:"Urgent" },
  { id:"RIG-TX-006", client:"Carlos & Mia Reyes",       email:"c.reyes@email.com",    type:"HO-3",  premium:"$2,100/yr", dwelling:"$390,000", liability:"$300,000", deductible:"$2,500", renewal:"2026-12-10", status:"Active" },
  { id:"RIG-TX-007", client:"Tiffany Banks",            email:"t.banks@email.com",    type:"Ranch", premium:"$980/yr",   dwelling:"$180,000", liability:"$100,000", deductible:"$1,000", renewal:"2027-03-15", status:"Active" },
  { id:"RIG-TX-008", client:"Raymond Owl",              email:"r.owl@email.com",      type:"HO-3",  premium:"$3,450/yr", dwelling:"$740,000", liability:"$500,000", deductible:"$5,000", renewal:"2026-07-28", status:"Renewing" },
  { id:"RIG-TX-009", client:"Nate Stephens",             email:"natedogg18@gmail.com", type:"HO-3",  premium:"$2,650/yr", dwelling:"$520,000", liability:"$300,000", deductible:"$2,500", renewal:"2026-09-01", status:"Active" },
  { id:"RIG-TX-009", client:"Nate Stephens",             email:"natedogg18@gmail.com", type:"HO-3",  premium:"$2,650/yr", dwelling:"$520,000", liability:"$300,000", deductible:"$2,500", renewal:"2026-09-01", status:"Active" },
  { id:"RIG-TX-010", client:"Kayden",                   email:"kayden@email.com",     type:"HO-3",  premium:"$2,420/yr", dwelling:"$495,000", liability:"$300,000", deductible:"$2,000", renewal:"2026-10-15", status:"Active" },
];

const CREDENTIALS = { username:"admin", password:"admin" };

const fmtDate = (d) => {
  if (!d) return '';
  const parts = String(d).split('-');
  if (parts.length === 3) return `${parts[1]}/${parts[2]}/${parts[0]}`;
  return d;
};

const EMPTY_POLICY = { id:"", client:"", email:"", type:"HO-3", premium:"", dwelling:"", liability:"$300,000", deductible:"$2,500", renewal:"", status:"Active" };

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [synced, setSynced] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [policies, setPolicies] = useState(POLICIES);
  const [adminOpen, setAdminOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [addForm, setAddForm] = useState(EMPTY_POLICY);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);

  // Load policies from JSONBin on login
  useEffect(() => {
    if (!loggedIn) return;
    loadPoliciesFromBin().then(loaded => { if (loaded) setPolicies(loaded); });
  }, [loggedIn]);

  const persist = async (updated) => {
    setSaving(true);
    setSaveMsg(null);
    await savePoliciesToBin(updated);
    setSaving(false);
    setSaveMsg('Saved!');
    setTimeout(() => setSaveMsg(null), 2000);
  };

  const startEdit = (p) => { setEditingId(p.id); setEditForm({...p}); };
  const saveEdit = () => {
    const updated = policies.map(p => p.id===editingId ? {...editForm} : p);
    setPolicies(updated);
    persist(updated);
    setEditingId(null);
  };
  const deletePolicy = (id) => {
    const updated = policies.filter(p => p.id!==id);
    setPolicies(updated);
    persist(updated);
  };
  const addPolicy = () => {
    if (!addForm.client) return;
    const nextNum = String(policies.length + 1).padStart(3, '0');
    const newPolicy = { ...addForm, id: `RIG-TX-${nextNum}`, updatedAt: new Date().toISOString() };
    const updated = [...policies, newPolicy];
    setPolicies(updated);
    persist(updated);
    setAddForm(EMPTY_POLICY);
    setShowAdd(false);
  };

  const login = (e) => {
    e.preventDefault();
    if(user===CREDENTIALS.username && pass===CREDENTIALS.password) {
      setLoggedIn(true); setError("");
    } else {
      setError("Invalid credentials. Please try again.");
    }
  };

  const handleSync = () => {
    setSyncing(true);
    setTimeout(()=>{ setSyncing(false); setSynced(true); }, 1500);
  };

  const statusColor = { Active:"#3F6212", Urgent:"#DC2626", Renewing:"#92400E" };
  const statusBg    = { Active:"#F7FEE7", Urgent:"#FEF2F2", Renewing:"#FEF3C7" };

  if(!loggedIn) return (
    <div style={{ minHeight:"100vh", background:`linear-gradient(135deg, #1C1009 0%, #2D1B0E 50%, #3B2009 100%)`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Segoe UI',system-ui,sans-serif" }}>
      {/* Background texture overlay */}
      <div style={{ position:"fixed", inset:0, backgroundImage:"radial-gradient(circle at 20% 50%, rgba(146,64,14,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(217,119,6,0.1) 0%, transparent 50%)", pointerEvents:"none" }} />
      <div style={{ position:"relative", zIndex:1, width:420 }}>
        {/* Logo card */}
        <div style={{ textAlign:"center", marginBottom:24 }}>
          <div style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", width:72, height:72, borderRadius:16, background:"linear-gradient(135deg, #92400E, #D97706)", boxShadow:"0 8px 32px rgba(146,64,14,0.4)", fontSize:36, marginBottom:16 }}>🤠</div>
          <div style={{ color:"#FEF3C7", fontSize:26, fontWeight:800, letterSpacing:-.5 }}>Ranchers Insurance</div>
          <div style={{ color:"#D97706", fontSize:11, letterSpacing:3, fontWeight:600, marginTop:4, textTransform:"uppercase" }}>Protecting What You've Built</div>
        </div>

        <div style={{ background:"rgba(255,255,255,0.05)", backdropFilter:"blur(12px)", borderRadius:16, padding:36, border:"1px solid rgba(146,64,14,0.3)", boxShadow:"0 25px 50px rgba(0,0,0,0.5)" }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#D97706", marginBottom:24, textAlign:"center", textTransform:"uppercase", letterSpacing:1 }}>Agent Portal — Secure Login</div>
          <form onSubmit={login}>
            <div style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:11, fontWeight:700, color:"#A8956A", textTransform:"uppercase", letterSpacing:.6, marginBottom:6 }}>Agent Email</label>
              <input id="username" value={user} onChange={e=>setUser(e.target.value)}
                placeholder="agent@youragency.com"
                style={{ width:"100%", padding:"12px 14px", borderRadius:8, border:"1.5px solid rgba(146,64,14,0.4)", background:"rgba(0,0,0,0.3)", color:"#FEF3C7", fontSize:13, fontFamily:"inherit", boxSizing:"border-box", outline:"none" }} />
            </div>
            <div style={{ marginBottom:28 }}>
              <label style={{ display:"block", fontSize:11, fontWeight:700, color:"#A8956A", textTransform:"uppercase", letterSpacing:.6, marginBottom:6 }}>Password</label>
              <input id="password" type="password" value={pass} onChange={e=>setPass(e.target.value)}
                placeholder="••••••••"
                style={{ width:"100%", padding:"12px 14px", borderRadius:8, border:"1.5px solid rgba(146,64,14,0.4)", background:"rgba(0,0,0,0.3)", color:"#FEF3C7", fontSize:13, fontFamily:"inherit", boxSizing:"border-box", outline:"none" }} />
            </div>
            {error && <div style={{ background:"rgba(220,38,38,0.15)", border:"1px solid #DC2626", borderRadius:6, padding:"10px 14px", fontSize:12, color:"#FCA5A5", marginBottom:16 }}>{error}</div>}
            <button type="submit" style={{ width:"100%", padding:"14px", background:"linear-gradient(135deg, #92400E, #D97706)", color:"#fff", border:"none", borderRadius:8, fontSize:14, fontWeight:800, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 15px rgba(146,64,14,0.4)" }}>
              Sign In to Portal
            </button>
          </form>
          <div style={{ marginTop:20, borderTop:"1px solid rgba(146,64,14,0.2)", paddingTop:16 }}>
            <div style={{ fontSize:10, fontWeight:700, color:"#A8956A", textTransform:"uppercase", letterSpacing:.5, marginBottom:6 }}>Demo Credentials</div>
            <div style={{ fontSize:11, color:"#78716C", lineHeight:1.8 }}>
              <span style={{ color:"#A8956A" }}>Username:</span> admin<br/>
              <span style={{ color:"#A8956A" }}>Password:</span> admin
            </div>
          </div>
        </div>
        <div style={{ textAlign:"center", marginTop:20, fontSize:10, color:"#57534E" }}>
          © 2026 Ranchers Insurance Group · Licensed in all 50 states · Member NAIC
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:"#FAF5EB", fontFamily:"'Segoe UI',system-ui,sans-serif" }}>
      {/* Header */}
      <div style={{ background:BRAND.nav, padding:"0 32px", display:"flex", alignItems:"center", justifyContent:"space-between", boxShadow:"0 2px 12px rgba(0,0,0,0.3)" }}>
        <div style={{ padding:"14px 0", display:"flex", alignItems:"center", gap:14 }}>
          <div style={{ width:40, height:40, borderRadius:10, background:"linear-gradient(135deg, #92400E, #D97706)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>🤠</div>
          <div>
            <div style={{ color:"#FEF3C7", fontSize:16, fontWeight:800, letterSpacing:-.3 }}>Ranchers Insurance Group</div>
            <div style={{ color:"#D97706", fontSize:9, letterSpacing:2, fontWeight:600, textTransform:"uppercase" }}>Agent Portal</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:20 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(217,119,6,0.3)", borderRadius:8, padding:"7px 14px" }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:"#4ADE80" }} />
            <span style={{ color:"#D97706", fontSize:12, fontWeight:600 }}>Scuba Steve's Deep Sea Insurance</span>
          </div>
          <button onClick={()=>setAdminOpen(v=>!v)} style={{ padding:"7px 16px", background: adminOpen?"#92400E":"transparent", border:"1px solid rgba(146,64,14,0.5)", borderRadius:6, color: adminOpen?"#FEF3C7":"#A8956A", fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>⚙️ Admin</button>
          <button onClick={()=>setLoggedIn(false)} style={{ padding:"7px 16px", background:"transparent", border:"1px solid rgba(146,64,14,0.5)", borderRadius:6, color:"#A8956A", fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>Sign Out</button>
        </div>
      </div>

      {/* Sub header bar */}
      <div style={{ background:"#2D1B0E", padding:"10px 32px", display:"flex", alignItems:"center", gap:24, borderBottom:"2px solid #92400E" }}>
        {["📋 Policy Portfolio","📊 Reports","🔔 Renewals","📞 Support"].map(item=>(
          <div key={item} style={{ fontSize:12, fontWeight:600, color: item.includes("Policy")?"#D97706":"#78716C", cursor:"pointer", paddingBottom:2, borderBottom: item.includes("Policy")?"2px solid #D97706":"2px solid transparent" }}>{item}</div>
        ))}
      </div>

      <div style={{ maxWidth:1200, margin:"0 auto", padding:"28px 24px" }}>

        {/* Admin Panel */}
        {adminOpen && (
          <div style={{ background:"#fff", borderRadius:12, border:"2px solid #92400E", padding:24, marginBottom:24, boxShadow:"0 4px 20px rgba(0,0,0,0.1)" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ fontSize:15, fontWeight:800, color:"#1C1009" }}>⚙️ Admin — Manage Policies</div>
                {saving && <span style={{ fontSize:12, color:"#D97706", fontWeight:600 }}>💾 Saving...</span>}
                {saveMsg && <span style={{ fontSize:12, color:"#3F6212", fontWeight:600 }}>✅ {saveMsg}</span>}
              </div>
              <button onClick={()=>setShowAdd(v=>!v)} style={{ background:"linear-gradient(135deg,#92400E,#D97706)", color:"#fff", border:"none", borderRadius:7, padding:"8px 18px", fontWeight:700, fontSize:13, cursor:"pointer" }}>+ Add Policy</button>
            </div>

            {showAdd && (
              <div style={{ background:"#FAF5EB", borderRadius:8, padding:16, marginBottom:16, border:"1px solid #E7DFD0" }}>
                <div style={{ fontSize:12, fontWeight:700, color:"#92400E", marginBottom:12 }}>NEW POLICY</div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:10 }}>
                  {[["Client Name","client"],["Email","email"],["Type","type"],["Premium","premium"],["Dwelling","dwelling"],["Liability","liability"],["Deductible","deductible"],["Renewal","renewal"],["Status","status"]].map(([lbl,key])=>(
                    <div key={key}>
                      <div style={{ fontSize:10, fontWeight:700, color:"#78716C", marginBottom:3 }}>{lbl}</div>
                      <input value={addForm[key]} onChange={e=>setAddForm(p=>({...p,[key]:e.target.value}))}
                        style={{ width:"100%", padding:"6px 9px", borderRadius:6, border:"1.5px solid #E7DFD0", fontSize:12, boxSizing:"border-box" }} />
                    </div>
                  ))}
                </div>
                <button onClick={addPolicy} style={{ background:"#3F6212", color:"#fff", border:"none", borderRadius:6, padding:"8px 20px", fontWeight:700, fontSize:13, cursor:"pointer" }}>Save Policy</button>
              </div>
            )}

            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {policies.map(p=>(
                <div key={p.id} style={{ border:"1px solid #E7DFD0", borderRadius:8, padding:"12px 16px", background:"#FDFAF4" }}>
                  {editingId===p.id ? (
                    <div>
                      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:10 }}>
                        {[["Client Name","client"],["Email","email"],["Type","type"],["Premium","premium"],["Dwelling","dwelling"],["Liability","liability"],["Deductible","deductible"],["Renewal","renewal"],["Status","status"]].map(([lbl,key])=>(
                          <div key={key}>
                            <div style={{ fontSize:10, fontWeight:700, color:"#78716C", marginBottom:3 }}>{lbl}</div>
                            <input value={editForm[key]||""} onChange={e=>setEditForm(f=>({...f,[key]:e.target.value}))}
                              style={{ width:"100%", padding:"6px 9px", borderRadius:6, border:"1.5px solid #D97706", fontSize:12, boxSizing:"border-box" }} />
                          </div>
                        ))}
                      </div>
                      <div style={{ display:"flex", gap:8 }}>
                        <button onClick={saveEdit} style={{ background:"#3F6212", color:"#fff", border:"none", borderRadius:6, padding:"7px 18px", fontWeight:700, fontSize:12, cursor:"pointer" }}>Save</button>
                        <button onClick={()=>setEditingId(null)} style={{ background:"#F5EFE4", color:"#78716C", border:"1px solid #E7DFD0", borderRadius:6, padding:"7px 18px", fontWeight:700, fontSize:12, cursor:"pointer" }}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                      <span style={{ fontWeight:700, fontSize:12, color:"#D97706", minWidth:100, fontFamily:"monospace" }}>{p.id}</span>
                      <span style={{ fontWeight:700, fontSize:13, color:"#1C1009", flex:1 }}>{p.client}</span>
                      <span style={{ fontSize:12, color:"#78716C" }}>{p.type}</span>
                      <span style={{ fontSize:12, color:"#78716C" }}>{p.premium}</span>
                      <span style={{ fontSize:11, padding:"3px 10px", borderRadius:99, fontWeight:700, background:statusBg[p.status]||"#F5F5F5", color:statusColor[p.status]||"#78716C" }}>{p.status}</span>
                      <button onClick={()=>startEdit(p)} style={{ background:"#FEF3C7", color:"#92400E", border:"1px solid #D97706", borderRadius:6, padding:"5px 14px", fontWeight:700, fontSize:11, cursor:"pointer" }}>Edit</button>
                      <button onClick={()=>deletePolicy(p.id)} style={{ background:"#FEF2F2", color:"#DC2626", border:"1px solid #FCA5A5", borderRadius:6, padding:"5px 14px", fontWeight:700, fontSize:11, cursor:"pointer" }}>Delete</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
          {[
            ["Total Policies", policies.length, BRAND.accent, "📋"],
            ["Active Policies", policies.filter(p=>p.status==="Active").length, BRAND.green, "✅"],
            ["Urgent Renewals", policies.filter(p=>p.status==="Urgent").length, "#DC2626", "🔴"],
            ["Annual Premium", "$"+policies.reduce((a,p)=>a+parseInt((p.premium||"0").replace(/\D/g,"")),0).toLocaleString(), BRAND.accentMid, "💰"],
          ].map(([label,val,color,icon])=>(
            <div key={label} style={{ background:"#fff", borderRadius:12, padding:"18px 20px", border:`1px solid ${color}20`, boxShadow:"0 1px 4px rgba(0,0,0,0.06)", borderLeft:`4px solid ${color}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div>
                  <div style={{ fontSize:11, color:"#78716C", fontWeight:600, textTransform:"uppercase", letterSpacing:.5 }}>{label}</div>
                  <div style={{ fontSize:26, fontWeight:800, color, marginTop:6 }}>{val}</div>
                </div>
                <div style={{ fontSize:24 }}>{icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Sync bar */}
        <div style={{ background:"#fff", borderRadius:12, border:`1px solid ${BRAND.accent}30`, padding:"16px 22px", marginBottom:20, display:"flex", alignItems:"center", justifyContent:"space-between", boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ width:42, height:42, borderRadius:10, background:BRAND.accentLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>🔄</div>
            <div>
              <div style={{ fontSize:14, fontWeight:700, color:"#1C1009" }}>PolicyDesk Integration</div>
              <div style={{ fontSize:11, color:"#78716C", marginTop:2 }}>{synced ? "✅ All 8 records synced to PolicyDesk — last sync just now" : "Ready to export all policies to PolicyDesk CRM"}</div>
            </div>
          </div>
          <button id="sync-btn" onClick={handleSync} disabled={syncing}
            style={{ padding:"11px 24px", background:synced?BRAND.green:syncing?"#A8956A":`linear-gradient(135deg, ${BRAND.accent}, ${BRAND.accentMid})`,
              color:"#fff", border:"none", borderRadius:8, fontSize:13, fontWeight:800, cursor:syncing?"not-allowed":"pointer", fontFamily:"inherit", boxShadow:synced||syncing?"none":"0 4px 12px rgba(146,64,14,0.3)" }}>
            {syncing?"⏳ Syncing…":synced?"✅ Synced to PolicyDesk":"🚀 Sync to PolicyDesk"}
          </button>
        </div>

        {/* Table */}
        <div style={{ background:"#fff", borderRadius:12, border:"1px solid #E7DFD0", overflow:"hidden", boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={{ padding:"18px 24px", borderBottom:"1px solid #E7DFD0", background:"linear-gradient(135deg, #2D1B0E, #3B2009)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div>
              <div style={{ fontSize:15, fontWeight:800, color:"#FEF3C7" }}>Policy Portfolio — {policies.length} Records</div>
              <div style={{ fontSize:11, color:"#A8956A", marginTop:2 }}>Agent of Record: Scuba Steve Malone · License: TX-DI-88812</div>
            </div>
            <div style={{ fontSize:11, color:"#78716C", background:"rgba(0,0,0,0.2)", padding:"5px 12px", borderRadius:6 }}>
              As of {new Date().toLocaleDateString()}
            </div>
          </div>
          <table id="policy-table" style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ background:"#FAF5EB" }}>
                {["Policy #","Client","Type","Premium","Dwelling","Liability","Deductible","Renewal","Status"].map(h=>(
                  <th key={h} style={{ padding:"11px 16px", textAlign:"left", fontSize:10, fontWeight:700, color:"#92400E", textTransform:"uppercase", letterSpacing:.5, borderBottom:"2px solid #E7DFD0" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {policies.map((p,i)=>(
                <tr key={p.id} style={{ background:i%2===0?"#fff":"#FDFAF4", borderBottom:"1px solid #F5EFE4" }}>
                  <td style={{ padding:"13px 16px", fontWeight:700, color:BRAND.accentMid, fontFamily:"monospace" }}>{p.id}</td>
                  <td style={{ padding:"13px 16px", fontWeight:700, color:"#1C1009" }}>{p.client}</td>
                  <td style={{ padding:"13px 16px" }}>
                    <span style={{ padding:"3px 10px", borderRadius:99, fontSize:10, fontWeight:700, background:BRAND.accentLight, color:BRAND.accent }}>{p.type}</span>
                  </td>
                  <td style={{ padding:"13px 16px", fontWeight:800, color:"#1C1009" }}>{p.premium}</td>
                  <td style={{ padding:"13px 16px", color:"#57534E" }}>{p.dwelling}</td>
                  <td style={{ padding:"13px 16px", color:"#57534E" }}>{p.liability}</td>
                  <td style={{ padding:"13px 16px", color:"#57534E" }}>{p.deductible}</td>
                  <td style={{ padding:"13px 16px", color:"#57534E" }}>{fmtDate(p.renewal)}</td>
                  <td style={{ padding:"13px 16px" }}>
                    <span style={{ padding:"4px 12px", borderRadius:99, fontSize:10, fontWeight:700, background:statusBg[p.status], color:statusColor[p.status] }}>{p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div style={{ marginTop:24, textAlign:"center", fontSize:10, color:"#A8956A", lineHeight:1.8 }}>
          Ranchers Insurance Group · Licensed in all 50 states · NAIC #88412 · Member of the Independent Insurance Agents of America<br/>
          This portal is for authorized agents only. Unauthorized access is prohibited and may be prosecuted.
        </div>
      </div>
    </div>
  );
}
