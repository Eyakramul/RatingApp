import React, { useState, useEffect } from "react";
import { api, setToken, getToken } from "./api.js";

// Super light "router"
const screens = ["login","signup","user","admin","owner"];

export default function App() {
  const [screen, setScreen] = useState("login");
  const [role, setRole] = useState(null);
  const [name, setName] = useState("");
  useEffect(() => {}, []);

  return (
    <div style={{ maxWidth: 900, margin: "40px auto", fontFamily: "system-ui, sans-serif" }}>
      <h1>⭐ Store Ratings</h1>
      <p style={{color:"#555"}}>No fuss, just useful.</p>
      {screen === "login" && <Login onLogged={(r, n) => { setRole(r); setName(n); setScreen(r==="admin"?"admin":r==="owner"?"owner":"user"); }} onGoSignup={() => setScreen("signup")} />}
      {screen === "signup" && <Signup onDone={() => setScreen("user")} />}
      {screen === "user" && <UserHome name={name} />}
      {screen === "admin" && <AdminHome />}
      {screen === "owner" && <OwnerHome />}
      {(role || getToken()) && <button onClick={()=>{ setToken(null); setRole(null); setScreen("login"); }}>Log out</button>}
    </div>
  );
}

function Login({ onLogged, onGoSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  return (
    <div>
      <h2>Login</h2>
      <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />{" "}
      <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />{" "}
      <button onClick={async ()=>{
        try {
          const res = await api("/auth/login",{ method:"POST", body: JSON.stringify({ email, password }) });
          setToken(res.token); onLogged(res.role, res.name);
        } catch(e){ setErr(e.message); }
      }}>Login</button>
      <div style={{color:"crimson"}}>{err}</div>
      <p>New here? <button onClick={onGoSignup}>Create an account</button></p>
    </div>
  );
}

function Signup({ onDone }) {
  const [form, setForm] = useState({ name:"", email:"", address:"", password:"" });
  const [err, setErr] = useState("");
  const onChange = (k, v) => setForm({ ...form, [k]: v });
  return (
    <div>
      <h2>Sign up (Normal User)</h2>
      <p style={{fontSize:12, color:"#666"}}>password 8-16 with 1 uppercase + 1 special.</p>
      <input placeholder="name" value={form.name} onChange={e=>onChange("name", e.target.value)} style={{width:"100%", marginBottom:8}} />
      <input placeholder="email" value={form.email} onChange={e=>onChange("email", e.target.value)} style={{width:"100%", marginBottom:8}} />
      <input placeholder="address" value={form.address} onChange={e=>onChange("address", e.target.value)} style={{width:"100%", marginBottom:8}} />
      <input placeholder="password" type="password" value={form.password} onChange={e=>onChange("password", e.target.value)} style={{width:"100%", marginBottom:8}} />
      <button onClick={async ()=>{
        try {
          const res = await api("/auth/signup",{ method:"POST", body: JSON.stringify(form) });
          setToken(res.token); onDone();
        } catch(e){ setErr(e.message); }
      }}>Create account</button>
      <div style={{color:"crimson"}}>{err}</div>
    </div>
  );
}

function UserHome({ name }) {
  const [q, setQ] = useState("");
  const [stores, setStores] = useState([]);
  const load = async (qq = "") => {
    const res = await api(`/stores${qq?`?q=${encodeURIComponent(qq)}`:""}`);
    setStores(res);
  };
  useEffect(()=>{ load(""); },[]);
  return (
    <div>
      <h2>Stores</h2>
      <input placeholder="Search by name or address..." value={q} onChange={e=>setQ(e.target.value)} />{" "}
      <button onClick={()=>load(q)}>Search</button>
      <table width="100%" cellPadding="6" style={{marginTop:10}}>
        <thead><tr><th>Name</th><th>Address</th><th>Overall</th><th>Your Rating</th><th>Action</th></tr></thead>
        <tbody>
          {stores.map(s => <RowStore key={s.id} store={s} onChanged={()=>load(q)} />)}
        </tbody>
      </table>
    </div>
  );
}

function RowStore({ store, onChanged }) {
  const [val, setVal] = useState(store.userRating || "");
  const save = async () => {
    await api(`/stores/${store.id}/ratings`, { method:"POST", body: JSON.stringify({ score: Number(val) }) });
    onChanged();
  };
  return (
    <tr>
      <td>{store.name}</td>
      <td>{store.address}</td>
      <td>{store.overallRating?.toFixed ? store.overallRating.toFixed(2) : store.overallRating}</td>
      <td><input value={val} onChange={e=>setVal(e.target.value)} size="3" placeholder="1-5" /></td>
      <td><button onClick={save}>Save</button></td>
    </tr>
  );
}

function AdminHome() {
  const [stats, setStats] = useState({ users:0, stores:0, ratings:0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [q, setQ] = useState(""); const [role, setRole] = useState("");
  const [sort, setSort] = useState("name"); const [dir, setDir] = useState("asc");
  const [newStore, setNewStore] = useState({ name:"", email:"", address:"", ownerId:"" });

  const load = async () => {
    setStats(await api("/admin/stats"));
    setUsers(await api(`/admin/users?q=${encodeURIComponent(q)}&role=${role}&sort=${sort}&dir=${dir}`));
    setStores(await api("/admin/stores"));
  };
  useEffect(()=>{ load(); }, []);

  const addStore = async () => {
    try {
      await api("/admin/stores", { 
        method:"POST", 
        body: JSON.stringify({ 
          name:newStore.name, 
          email:newStore.email, 
          address:newStore.address, 
          ownerId:newStore.ownerId || null 
        }) 
      });
      alert("Store added!");
      setNewStore({ name:"", email:"", address:"", ownerId:"" });
      load();
    } catch(e) { alert(e.message); }
  };

  const promoteUser = async (id) => {
    try {
      await api(`/admin/users/${id}/role`, { method:"PATCH", body: JSON.stringify({ role: "owner" }) });
      alert("User promoted to Owner!");
      load();
    } catch(e){ alert(e.message); }
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <p><b>Users:</b> {stats.users} • <b>Stores:</b> {stats.stores} • <b>Ratings:</b> {stats.ratings}</p>
      
      <h3>Users</h3>
      <div>
        <input placeholder="search name/email/address/role" value={q} onChange={e=>setQ(e.target.value)} />
        <select value={role} onChange={e=>setRole(e.target.value)}>
          <option value="">any role</option>
          <option value="admin">admin</option>
          <option value="user">user</option>
          <option value="owner">owner</option>
        </select>
        <select value={sort} onChange={e=>setSort(e.target.value)}>
          <option>name</option><option>email</option><option>address</option><option>role</option>
        </select>
        <select value={dir} onChange={e=>setDir(e.target.value)}>
          <option>asc</option><option>desc</option>
        </select>
        <button onClick={load}>Apply</button>
      </div>
      <table width="100%" cellPadding="6" style={{marginTop:10}}>
        <thead><tr><th>Name</th><th>Email</th><th>Address</th><th>Role</th><th>Action</th></tr></thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.address}</td>
              <td>{u.role}</td>
              <td>
                {u.role === "user" && (
                  <button onClick={()=>promoteUser(u.id)}>Make Owner</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 style={{marginTop:20}}>Add Store</h3>
      <input placeholder="name" value={newStore.name} onChange={e=>setNewStore({...newStore,name:e.target.value})} />{" "}
      <input placeholder="email" value={newStore.email} onChange={e=>setNewStore({...newStore,email:e.target.value})} />{" "}
      <input placeholder="address" value={newStore.address} onChange={e=>setNewStore({...newStore,address:e.target.value})} />{" "}
      <input placeholder="ownerId (optional)" value={newStore.ownerId} onChange={e=>setNewStore({...newStore,ownerId:e.target.value})} />{" "}
      <button onClick={addStore}>Add Store</button>

      <h3 style={{marginTop:20}}>Stores</h3>
      <table width="100%" cellPadding="6">
        <thead><tr><th>Name</th><th>Email</th><th>Address</th><th>Avg Rating</th></tr></thead>
        <tbody>{stores.map(s => <tr key={s.id}><td>{s.name}</td><td>{s.email}</td><td>{s.address}</td><td>{s.rating}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function OwnerHome() {
  const [rows, setRows] = useState([]);
  useEffect(()=>{ api("/owner/dashboard").then(setRows); },[]);
  return (
    <div>
      <h2>Store Owner</h2>
      {rows.map(r => (
        <div key={r.storeId} style={{border:"1px solid #ddd", padding:10, margin:"10px 0"}}>
          <b>{r.storeName}</b> — Average: {r.averageRating}
          <div style={{fontSize:12, color:"#666"}}>Recent ratings:</div>
          <ul>{r.raters.map((x,i)=><li key={i}>User #{x.userId}: {x.score}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}
