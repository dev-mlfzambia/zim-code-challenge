import React, { useState, useEffect } from "react";
import { getClients, createAssessment } from "../../api/api";
import "../Forms.css";

function Assessment() {
    const [clients, setClients] = useState([]);
    const [form, setForm] = useState({
        clientId: "",
        creditScore: "",
        riskLevel: "Low",
        notes: "",
    });
    const [message, setMessage] = useState("");

    useEffect(() => {
        getClients().then((res) => setClients(res.data));
    }, []);

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        try {
            await createAssessment({ ...form, creditScore: Number(form.creditScore) });
            setMessage("✅ Assessment saved successfully!");
            setForm({ clientId: "", creditScore: "", riskLevel: "Low", notes: "" });
        } catch {
            setMessage("❌ Failed to save assessment.");
        }
    };

    return (
        <div className="page">
            <h2>Client Assessment</h2>
            <p className="subtitle">Evaluate a client's credit worthiness and risk profile</p>

            <form className="card" onSubmit={submit}>
                <div className="form-group">
                    <label>Client</label>
                    <select name="clientId" value={form.clientId} onChange={handleChange} required>
                        <option value="">-- Select Client --</option>
                        {clients.map((c) => (
                            <option key={c.id} value={c.id}>{c.name} ({c.idNumber})</option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Credit Score (0–1000)</label>
                    <input
                        type="number" name="creditScore" min="0" max="1000"
                        placeholder="e.g. 720" value={form.creditScore}
                        onChange={handleChange} required
                    />
                </div>

                <div className="form-group">
                    <label>Risk Level</label>
                    <select name="riskLevel" value={form.riskLevel} onChange={handleChange}>
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Notes</label>
                    <textarea name="notes" rows="4" placeholder="Assessment notes..." value={form.notes} onChange={handleChange} />
                </div>

                <button type="submit" className="btn-primary">Save Assessment</button>
                {message && <p className="msg">{message}</p>}
            </form>
        </div>
    );
}

export default Assessment;
