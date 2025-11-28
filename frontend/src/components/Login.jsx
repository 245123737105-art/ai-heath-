// frontend/src/components/Login.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login(){
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const nav = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    if (user.trim() === "" || pass.trim() === "") {
      setErr("Enter username & password");
      return;
    }
    localStorage.setItem("ai_demo_token", btoa(user+":"+pass));
    nav("/");
  };

  return (
    <div style={{maxWidth:420, margin:"50px auto"}}>
      <div className="card" style={{padding:28}}>
        <h2 style={{marginTop:0}}>Sign in</h2>
        <form onSubmit={submit}>
          <div className="form-row"><label>Username</label><input name="u" value={user} onChange={e=>setUser(e.target.value)} /></div>
          <div className="form-row"><label>Password</label><input type="password" name="p" value={pass} onChange={e=>setPass(e.target.value)} /></div>
          {err && <div style={{color:"#fda4af", marginBottom:8}}>{err}</div>}
          <div style={{display:"flex", justifyContent:"flex-end"}}>
            <button className="btn" type="submit">Sign in</button>
          </div>
        </form>
      </div>
    </div>
  );
}
