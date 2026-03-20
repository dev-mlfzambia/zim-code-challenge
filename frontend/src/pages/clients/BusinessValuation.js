import React, { useState, useEffect } from "react";
import { getClients, createValuation, saveOffline } from "../../api/api";
import "../Forms.css";

function BusinessValuation() {
    const [clients, setClients] = useState([]);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [message, setMessage] = useState("");
    const [form, setForm] = useState({
        clientId: "",
        businessName: "",
        businessType: "",
        totalAssets: "",
        totalLiabilities: "",
        monthlyRevenue: "",
        monthlyExpenses: "",
        requestedLoanAmount: "",
        loanPurpose: "",
        notes: "",
    });

    useEffect(() => {
        getClients().then((res) => setClients(res.data));
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);
        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const numericForm = () => ({
        ...form,
        clientId: Number(form.clientId),
        totalAssets: Number(form.totalAssets),
        totalLiabilities: Number(form.totalLiabilities),
        monthlyRevenue: Number(form.monthlyRevenue),
        monthlyExpenses: Number(form.monthlyExpenses),
        requestedLoanAmount: Number(form.requestedLoanAmount),
    });

    const submit = async (e) => {
        e.preventDefault();
        if (!isOnline) {
            await saveOffline("offline_valuations", numericForm());
            setMessage("📴 Offline — Valuation saved locally. Will sync when online.");
            return;
        }
        try {
            await createValuation(numericForm());
            setMessage("✅ Business valuation saved!");
            setForm({ clientId: "", businessName: "", businessType: "", totalAssets: "", totalLiabilities: "", monthlyRevenue: "", monthlyExpenses: "", requestedLoanAmount: "", loanPurpose: "", notes: "" });
        } catch {
            setMessage("❌ Failed to save. Saving offline as backup...");
            await saveOffline("offline_valuations", numericForm());
        }
    };

    const netWorth = (Number(form.totalAssets) || 0) - (Number(form.totalLiabilities) || 0);
    const netMonthly = (Number(form.monthlyRevenue) || 0) - (Number(form.monthlyExpenses) || 0);

    return (
        <div className="page">
            <h2>Business Valuation</h2>
            <p className="subtitle">Evaluate a client's business financial health for loan assessment</p>
            {!isOnline && <div className="offline-banner">⚠️ You are offline — data will be saved locally</div>}

            <form className="card" onSubmit={submit}>
                <div className="form-section-title">Client & Business Info</div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Client</label>
                        <select name="clientId" value={form.clientId} onChange={handleChange} required>
                            <option value="">-- Select Client --</option>
                            {clients.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Business Name</label>
                        <input name="businessName" placeholder="e.g. Mama Fua Shop" value={form.businessName} onChange={handleChange} required />
                    </div>
                </div>
                <div className="form-group">
                    <label>Business Type</label>
                    <input name="businessType" placeholder="e.g. Retail, Agriculture, Transport" value={form.businessType} onChange={handleChange} required />
                </div>

                <div className="form-section-title">Financial Summary</div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Total Assets (USD)</label>
                        <input type="number" name="totalAssets" placeholder="0.00" value={form.totalAssets} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Total Liabilities (USD)</label>
                        <input type="number" name="totalLiabilities" placeholder="0.00" value={form.totalLiabilities} onChange={handleChange} />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Monthly Revenue (USD)</label>
                        <input type="number" name="monthlyRevenue" placeholder="0.00" value={form.monthlyRevenue} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Monthly Expenses (USD)</label>
                        <input type="number" name="monthlyExpenses" placeholder="0.00" value={form.monthlyExpenses} onChange={handleChange} />
                    </div>
                </div>

                {(form.totalAssets || form.totalLiabilities || form.monthlyRevenue || form.monthlyExpenses) ? (
                    <div className="calc-summary">
                        <span>Net Worth: <strong>$ {netWorth.toLocaleString()}</strong></span>
                        <span>Monthly Profit: <strong>$ {netMonthly.toLocaleString()}</strong></span>
                    </div>
                ) : null}

                <div className="form-section-title">Loan Request</div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Requested Loan Amount (USD)</label>
                        <input type="number" name="requestedLoanAmount" placeholder="0.00" value={form.requestedLoanAmount} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Loan Purpose</label>
                        <input name="loanPurpose" placeholder="e.g. Expand stock" value={form.loanPurpose} onChange={handleChange} />
                    </div>
                </div>
                <div className="form-group">
                    <label>Additional Notes</label>
                    <textarea name="notes" rows="3" placeholder="Any other observations..." value={form.notes} onChange={handleChange} />
                </div>

                <button type="submit" className="btn-primary">{isOnline ? "Save Valuation" : "Save Offline"}</button>
                {message && <p className="msg">{message}</p>}
            </form>
        </div>
    );
}

export default BusinessValuation;
