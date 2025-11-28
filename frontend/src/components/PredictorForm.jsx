import React, {useState} from "react";

const initial = {
  Pregnancies: 0, Glucose: 120, BloodPressure: 70, SkinThickness: 20,
  Insulin: 80, BMI: 25.0, DiabetesPedigreeFunction: 0.5, Age: 30
};

export default function PredictorForm({onResult}){
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);

  const handle = (e) => {
    const {name, value} = e.target;
    setForm(prev => ({...prev, [name]: value}));
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify(form)
      });
      const data = await res.json();
      onResult && onResult(data);
    } catch (err) {
      alert("Error connecting to backend: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit}>
      {Object.keys(initial).map(k => (
        <div className="form-row" key={k}>
          <label>{k}</label>
          <input name={k} value={form[k]} onChange={handle} />
        </div>
      ))}
      <div style={{display:"flex", gap:10, marginTop:12}}>
        <button className="btn" type="submit" disabled={loading}>{loading ? "Checking..." : "Predict Risk"}</button>
      </div>
    </form>
  );
}
