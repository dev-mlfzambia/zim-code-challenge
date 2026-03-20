import React, { useEffect, useState } from "react";
import API from "../../api/api";

function Groups() {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadGroups(); }, []);

    const loadGroups = async () => {
        setLoading(true);
        try {
            const res = await API.get("/group-registrations");
            setGroups(res.data);
        } catch {
            // failed to load
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page">
            <h2>Registered Groups</h2>
            <p className="subtitle">{groups.length} group{groups.length !== 1 ? "s" : ""} registered in the system</p>

            <div className="card">
                {loading ? (
                    <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "1.5rem" }}>Loading...</p>
                ) : groups.length === 0 ? (
                    <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "1.5rem" }}>
                        No groups registered yet. Go to <strong>Group Reg</strong> to create one.
                    </p>
                ) : (
                    <div className="client-list">
                        {groups.map((g) => {
                            const members = g.membersJson ? JSON.parse(g.membersJson) : [];
                            return (
                                <div key={g.id} className="client-card" style={{ display: "block", marginBottom: "1rem" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.5rem" }}>
                                        <div className="client-name">{g.groupName}</div>
                                        <div className="client-meta">Centre: {g.centre || "N/A"}</div>
                                    </div>
                                    <div className="client-meta" style={{ marginBottom: "0.5rem" }}>Location: {g.groupLocation || "N/A"} &nbsp;|&nbsp; Savings: ${g.agreedSavingsContribution}</div>
                                    <div style={{ fontSize: "0.85rem", color: "var(--text-color)" }}>
                                        <strong>Members ({members.length}): </strong>
                                        {members.map(m => m.name).join(", ")}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <button className="btn-secondary" onClick={loadGroups} style={{ marginTop: "0.5rem" }}>
                🔃 Refresh
            </button>
        </div>
    );
}

export default Groups;
