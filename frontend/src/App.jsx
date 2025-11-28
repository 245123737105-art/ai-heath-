// frontend/src/App.jsx
import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PredictorForm from "./components/PredictorForm";
import ResultCard from "./components/ResultCard";
import NavBar from "./components/NavBar";
import Login from "./components/Login";
import "./App.css";

function Home() {
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [importances, setImportances] = useState([]);
  const [importLoading, setImportLoading] = useState(true);

  useEffect(()=> {
    fetch("http://127.0.0.1:5000/history")
      .then(r => r.json()).then(setHistory).catch(()=> setHistory([]));

    setImportLoading(true);
    fetch("http://127.0.0.1:5000/feature_importance")
      .then(r => r.json())
      .then((payload) => {
        if (Array.isArray(payload)) setImportances(payload);
        else if (Array.isArray(payload.importances)) setImportances(payload.importances);
        else if (Array.isArray(payload.pairs)) setImportances(payload.pairs);
        else setImportances([]);
      })
      .catch(()=> setImportances([]))
      .finally(()=> setImportLoading(false));
  },[]);

  return (
    <div className="container">
      <div className="header">
        <div>
          <div className="title">AI Health Risk Predictor</div>
        </div>
      </div>

      <div className="grid">
        <div className="left-col card">
          <PredictorForm onResult={(r)=>{
            setResult(r);
            fetch("http://127.0.0.1:5000/history").then(res=>res.json()).then(setHistory).catch(()=>{});
          }} />
          {result && <ResultCard result={result} importances={importances} />}
        </div>

        <aside className="right-col">
          <div className="card history-card">
            <h3>Prediction History</h3>
            <div className="history-list">
              {history.length===0 && <div className="muted">No history yet</div>}
              {history.map(h => (
                <div className="history-item" key={h.id}>
                  <div className="history-left">{h.created_at?.split("T")[0] ?? ""} — {h.input}</div>
                  <div className="history-right">{(h.prob*100).toFixed(1)}% • {h.label===1?"Positive":"Negative"}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card imp-card">
            <h3>Feature Importance</h3>
            {importLoading && <div className="muted">Loading importances…</div>}
            {!importLoading && importances.length===0 && <div className="muted">No importances available</div>}
            {!importLoading && importances.length>0 && (
              <div style={{marginTop:10}}>
                {importances.map(item => (
                  <div key={item.feature} style={{marginBottom:10}}>
                    <div className="imp-row">
                      <div className="imp-name">{item.feature}</div>
                      <div className="imp-val">{((item.normalized ?? item.importance ?? 0) * 100).toFixed(1)}%</div>
                    </div>
                    <div className="bar"><div style={{width:`${((item.normalized ?? item.importance ?? 0) * 100)}%`, height:12, borderRadius:8}}/></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

/* Protected route wrapper */
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("ai_demo_token");
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
