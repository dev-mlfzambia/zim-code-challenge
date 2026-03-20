import React, { useState, useEffect } from "react";
import { createClient, getGroups } from "../../api/api";
import "../Forms.css";

function RegisterClient() {
    const [form, setForm] = useState({ name: "", idNumber: "", phone: "", address: "", groupName: "" });
    const [message, setMessage] = useState("");
    const [groups, setGroups] = useState([]);

    useEffect(() => {
        getGroups().then((res) => setGroups(res.data)).catch((err) => console.error("Failed to fetch groups", err));
    }, []);

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        try {
            await createClient(form);
            setMessage("✅ Client registered successfully!");
            setForm({ name: "", idNumber: "", phone: "", address: "", groupName: "" });
        } catch {
            setMessage("❌ Failed to register client. Check the backend server.");
        }
    };

    return (
        <div className="page">
            <h2>Register New Client</h2>
            <p className="subtitle">Add a new loan applicant to the system</p>

            <form className="card" onSubmit={submit}>
                <div className="form-row">
                    <div className="form-group">
                        <label>Full Name</label>
                        <input name="name" placeholder="e.g. Jane Wanjiku" value={form.name} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label>National ID Number</label>
                        <input name="idNumber" placeholder="e.g. 12345678" value={form.idNumber} onChange={handleChange} required />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Phone Number</label>
                        <input name="phone" placeholder="e.g. 0712345678" value={form.phone} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label>Group Name</label>
                        <select name="groupName" value={form.groupName} onChange={handleChange} required>
                            <option value="">-- Select a Group --</option>
                            {groups.map(g => (
                                <option key={g.id} value={g.groupName}>{g.groupName}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="form-group">
                    <label>Address</label>
                    <input name="address" placeholder="e.g. Kibera, Nairobi" value={form.address} onChange={handleChange} />
                </div>

                <button type="submit" className="btn-primary">Register Client</button>
                {message && <p className="msg">{message}</p>}
            </form>
        </div>
    );
}

export default RegisterClient;
