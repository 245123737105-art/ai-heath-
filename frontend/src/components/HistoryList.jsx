import React from 'react';

export default function HistoryList({ items }) {
  if (!items || items.length === 0) return <div>No history yet</div>;

  return (
    <div>
      {items.slice(0,10).map((it) => (
        <div key={it.id} style={{ background:'#fff', padding:8, borderRadius:8, marginBottom:8 }}>
          <div><strong>{(it.prob*100).toFixed(1)}%</strong> — {it.label === 1 ? 'Positive' : 'Negative'}</div>
          <div style={{ fontSize:12, color:'#6b7280' }}>{new Date(it.created_at).toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}
