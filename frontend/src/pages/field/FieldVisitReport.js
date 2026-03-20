import React, { useState, useEffect } from "react";
import { getClients, createFieldReport, saveOffline } from "../../api/api";
import "../Forms.css";

function FieldVisitReport() {
    const [clients, setClients] = useState([]);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [locStatus, setLocStatus] = useState("idle"); // idle | loading | success | denied
    const [message, setMessage] = useState("");
    const [form, setForm] = useState({
        clientId: "",
        officerName: "",
        visitDate: new Date().toISOString().slice(0, 10),
        visitPurpose: "",
        visitNotes: "",
        latitude: "",
        longitude: "",
        locationAccuracy: "",
    });

    useEffect(() => {
        getClients().then((res) => setClients(res.data));
        const up = () => setIsOnline(true);
        const down = () => setIsOnline(false);
        window.addEventListener("online", up);
        window.addEventListener("offline", down);
        return () => {
            window.removeEventListener("online", up);
            window.removeEventListener("offline", down);
        };
    }, []);

    const captureLocation = () => {
        if (!navigator.geolocation) {
            setLocStatus("denied");
            return;
        }
        setLocStatus("loading");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setForm((f) => ({
                    ...f,
                    latitude: pos.coords.latitude.toFixed(6),
                    longitude: pos.coords.longitude.toFixed(6),
                    locationAccuracy: `±${Math.round(pos.coords.accuracy)}m`,
                }));
                setLocStatus("success");
            },
            () => setLocStatus("denied"),
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const handleChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        const payload = {
            ...form,
            clientId: Number(form.clientId),
            latitude: form.latitude ? Number(form.latitude) : null,
            longitude: form.longitude ? Number(form.longitude) : null,
        };
        if (!isOnline) {
            await saveOffline("offline_field_reports", payload);
            setMessage("📴 Offline — Report saved locally. Will sync when online.");
            return;
        }
        try {
            await createFieldReport(payload);
            setMessage("✅ Field visit report saved!");
            setForm({ clientId: "", officerName: "", visitDate: new Date().toISOString().slice(0, 10), visitPurpose: "", visitNotes: "", latitude: "", longitude: "", locationAccuracy: "" });
            setLocStatus("idle");
        } catch {
            setMessage("❌ Failed. Saving offline as backup...");
            await saveOffline("offline_field_reports", payload);
        }
    };

    return (
        <div className="page">
            <h2>Field Visit Report</h2>
            <p className="subtitle">Log a field visit to a client's location</p>
            {!isOnline && <div className="offline-banner">⚠️ You are offline — data will be saved locally</div>}

            <form className="card" onSubmit={submit}>
                <div className="form-section-title">Visit Details</div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Client</label>
                        <select name="clientId" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} required>
                            <option value="">-- Select Client --</option>
                            {clients.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Officer Name</label>
                        <input name="officerName" placeholder="Your name" value={form.officerName} onChange={(e) => setForm({ ...form, officerName: e.target.value })} required />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Visit Date</label>
                        <input type="date" name="visitDate" value={form.visitDate} onChange={(e) => setForm({ ...form, visitDate: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Purpose of Visit</label>
                        <input name="visitPurpose" placeholder="e.g. Loan disbursement, Follow-up" value={form.visitPurpose} onChange={(e) => setForm({ ...form, visitPurpose: e.target.value })} />
                    </div>
                </div>

                <div className="form-group">
                    <label>Visit Notes</label>
                    <textarea name="visitNotes" rows="4" placeholder="Describe what was observed, discussed, or agreed..." value={form.visitNotes} onChange={(e) => setForm({ ...form, visitNotes: e.target.value })} required />
                </div>

                <div className="form-section-title">GPS Location</div>
                <div className="gps-row">
                    <button type="button" className="btn-secondary" onClick={captureLocation} disabled={locStatus === "loading"}>
                        {locStatus === "loading" ? "📡 Getting location..." : "📍 Capture My Location"}
                    </button>
                    {locStatus === "success" && (
                        <div className="gps-info">
                            <span>🟢 Lat: <strong>{form.latitude}</strong></span>
                            <span>Lng: <strong>{form.longitude}</strong></span>
                            <span>Accuracy: <strong>{form.locationAccuracy}</strong></span>
                        </div>
                    )}
                    {locStatus === "denied" && <span className="gps-error">❌ Location access denied or unavailable</span>}
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: "1rem" }}>
                    {isOnline ? "Save Visit Report" : "Save Offline"}
                </button>
                {message && <p className="msg">{message}</p>}
            </form>
        </div>
    );
}

export default FieldVisitReport;
