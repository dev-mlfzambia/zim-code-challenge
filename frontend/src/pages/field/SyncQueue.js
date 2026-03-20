import React, { useState, useEffect } from "react";
import { getSyncQueue, getOfflineItems, flushOfflineData, createValuation, createFieldReport } from "../../api/api";
import "../Forms.css";

function SyncQueue() {
    const [queueItems, setQueueItems] = useState([]);
    const [offlineValuations, setOfflineValuations] = useState([]);
    const [offlineReports, setOfflineReports] = useState([]);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [syncMsg, setSyncMsg] = useState("");

    const loadData = async () => {
        if (isOnline) {
            try {
                const res = await getSyncQueue();
                setQueueItems(res.data);
            } catch { }
        }
        const vals = await getOfflineItems("offline_valuations") || [];
        const rpts = await getOfflineItems("offline_field_reports") || [];
        setOfflineValuations(vals);
        setOfflineReports(rpts);
    };

    useEffect(() => {
        loadData();
        const up = () => setIsOnline(true);
        const down = () => setIsOnline(false);
        window.addEventListener("online", up);
        window.addEventListener("offline", down);
        return () => {
            window.removeEventListener("online", up);
            window.removeEventListener("offline", down);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleFlush = async () => {
        setSyncMsg("🔄 Syncing offline data...");
        const vRes = await flushOfflineData("offline_valuations", createValuation);
        const fRes = await flushOfflineData("offline_field_reports", createFieldReport);
        const total = vRes.length + fRes.length;
        const ok = [...vRes, ...fRes].filter((r) => r.success).length;
        setSyncMsg(`✅ Synced ${ok}/${total} items to server.`);
        await loadData();
    };

    const statusBadge = (status) => {
        const colors = { pending: "#f59e0b", synced: "#10b981", failed: "#ef4444" };
        return <span style={{ background: colors[status] || "#6b7280", color: "#fff", borderRadius: "12px", padding: "2px 10px", fontSize: "0.75rem" }}>{status}</span>;
    };

    return (
        <div className="page">
            <h2>Musoni Sync Queue</h2>
            <p className="subtitle">Monitor synchronization status with the Musoni MFI platform</p>

            <div className="card">
                <div className="sync-header">
                    <span className={`status-dot ${isOnline ? "online" : "offline"}`}></span>
                    <strong>{isOnline ? "Online" : "Offline"}</strong>
                    <span style={{ marginLeft: "auto", color: "#888" }}>
                        Offline: {offlineValuations.length} valuations, {offlineReports.length} field reports
                    </span>
                    {isOnline && (offlineValuations.length > 0 || offlineReports.length > 0) && (
                        <button className="btn-primary" onClick={handleFlush}>⬆ Sync Now</button>
                    )}
                </div>
                {syncMsg && <p className="msg">{syncMsg}</p>}
            </div>

            {offlineValuations.length > 0 && (
                <div className="card">
                    <h3>📴 Offline Valuations ({offlineValuations.length})</h3>
                    {offlineValuations.map((v, i) => (
                        <div key={i} className="queue-item">
                            <span>{v.businessName}</span>
                            <span>KES {Number(v.requestedLoanAmount).toLocaleString()}</span>
                            <span style={{ color: "#f59e0b" }}>pending</span>
                        </div>
                    ))}
                </div>
            )}

            {offlineReports.length > 0 && (
                <div className="card">
                    <h3>📴 Offline Field Reports ({offlineReports.length})</h3>
                    {offlineReports.map((r, i) => (
                        <div key={i} className="queue-item">
                            <span>{r.officerName}</span>
                            <span>{r.visitDate}</span>
                            <span style={{ color: "#f59e0b" }}>pending</span>
                        </div>
                    ))}
                </div>
            )}

            <div className="card">
                <h3>Server Sync Queue</h3>
                {queueItems.length === 0 ? (
                    <p style={{ color: "#888", textAlign: "center", padding: "1rem" }}>No items in the server sync queue.</p>
                ) : (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Created</th>
                                <th>Error</th>
                            </tr>
                        </thead>
                        <tbody>
                            {queueItems.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.id}</td>
                                    <td>{item.type}</td>
                                    <td>{statusBadge(item.status)}</td>
                                    <td>{new Date(item.createdAt).toLocaleString()}</td>
                                    <td style={{ color: "#ef4444", fontSize: "0.8rem" }}>{item.errorMessage || "—"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default SyncQueue;
