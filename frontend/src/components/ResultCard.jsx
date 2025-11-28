import React from "react";

export default function ResultCard({result, importances}){
  const prob = Math.round(result.probability*1000)/10;
  const label = result.label===1 ? "Positive" : "Negative";
  const color = result.probability > 0.6 ? "var(--bad)" : (result.probability > 0.2 ? "var(--warn)" : "var(--good)");

  return (
    <div style={{marginTop:16}} className="card">
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:13, color:"var(--muted)"}}>Risk probability</div>
        <div className="prob" style={{color}}>{prob}%</div>
        <div className="label" style={{color}}>{label}</div>

        <div style={{marginTop:10}}>
          <div className="bar"><div style={{
            width:`${result.probability*100}%`,
            height:12,
            borderRadius:8,
            background: `linear-gradient(90deg, ${color}, #ffffff20)`}} /></div>
        </div>
      </div>
    </div>
  );
}
