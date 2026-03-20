import React, { useEffect, useState, useCallback } from "react";
import { getClients, triggerEcocash } from "../../api/api";
import "../Forms.css";

function Clients() {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [ecoMsg, setEcoMsg] = useState("");

    const loadClients = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getClients();
            setClients(res.data);
        } catch {
            // backend may not be running
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadClients(); }, [loadClients]);

    const handleEcoCash = async (client) => {
        const amountStr = window.prompt(`Enter amount in USD to charge ${client.name} via EcoCash:`, "10.00");
        if (!amountStr) return;
        const amount = parseFloat(amountStr);
        if (isNaN(amount) || amount <= 0) return alert("Invalid amount.");

        setEcoMsg("Initiating USSD push...");
        try {
            const res = await triggerEcocash({ clientId: client.id, phone: client.phone, amount });
            alert(`EcoCash Response:\n${res.data.message}`);
        } catch (e) {
            alert("Failed to connect to EcoCash mock service.");
        } finally {
            setEcoMsg("");
        }
    };

    const groupedClients = clients.reduce((acc, c) => {
        const gName = c.groupName || "Ungrouped";
        if (!acc[gName]) acc[gName] = [];
        acc[gName].push(c);
        return acc;
    }, {});

    return (
        <div className="page">
            <h2>Registered Clients</h2>
            <p className="subtitle">{clients.length} client{clients.length !== 1 ? "s" : ""} in the system</p>

            <div className="card">
                {loading ? (
                    <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "1.5rem" }}>Loading...</p>
                ) : clients.length === 0 ? (
                    <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "1.5rem" }}>
                        No clients registered yet. Go to <strong>Register</strong> to add your first client.
                    </p>
                ) : (
                    <div className="client-list">
                        {ecoMsg && <div style={{ padding: "0.5rem", background: "var(--primary-hover)", color: "white", marginBottom: "1rem", borderRadius: "5px" }}>{ecoMsg}</div>}
                        {Object.entries(groupedClients).sort(([a], [b]) => a.localeCompare(b)).map(([group, groupClients]) => (
                            <div key={group} style={{ marginBottom: "1.5rem" }}>
                                <h3 style={{ borderBottom: "1px solid #ddd", paddingBottom: "0.5rem", marginBottom: "1rem" }}>{group}</h3>
                                {groupClients.map((c) => (
                                    <div key={c.id} className="client-card">
                                        <div>
                                            <div className="client-name">{c.name}</div>
                                            <div className="client-meta">ID: {c.idNumber} &nbsp;|&nbsp; 📞 {c.phone}</div>
                                        </div>
                                        <div className="client-meta" style={{ textAlign: "right" }}>
                                            <div>{c.address}</div>
                                            <button 
                                                className="btn-primary" 
                                                style={{ marginTop: "0.5rem", fontSize: "0.8rem", padding: "0.3rem 0.6rem" }}
                                                onClick={() => handleEcoCash(c)}
                                            >
                                                📱 Pay via EcoCash
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <button className="btn-secondary" onClick={loadClients} style={{ marginTop: "0.5rem" }}>
                🔃 Refresh
            </button>
        </div>
    );
}

export default Clients;
