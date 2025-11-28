// frontend/src/components/NavBar.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function NavBar(){
  const navigate = useNavigate();
  const logged = !!localStorage.getItem("ai_demo_token");

  const signOut = () => {
    localStorage.removeItem("ai_demo_token");
    navigate("/login");
  };

  return (
    <div style={{background:"#07122a", padding:"12px 20px", borderBottom:"1px solid rgba(255,255,255,0.03)"}}>
      <div style={{maxWidth:1100, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center"}}>
        <div style={{color:"#bfefff", fontWeight:700}}>AI Health Predictor</div>
        <div>
          {logged ? (
            <button className="btn small" onClick={signOut}>Sign out</button>
          ) : (
            <button className="btn small" onClick={()=>navigate("/login")}>Login</button>
          )}
        </div>
      </div>
    </div>
  );
}
