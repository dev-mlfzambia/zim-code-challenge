import React, { useState } from "react";
import API from "../../api/api";
import SignatureField from "../../components/shared/SignatureField";
import "../Forms.css";
const emptyMember = { name: "", age: "", business: "", loanRequested: "" };

function GroupRegistration() {
    const today = new Date().toISOString().slice(0, 10);
    const [form, setForm] = useState({
        groupName: "", groupLocation: "", date: today, centre: "",
        loanOfficer: "", agreedSavingsContribution: "",
    });
    const [members, setMembers] = useState(
        Array.from({ length: 5 }, () => ({ ...emptyMember }))
    );
    const [loanOfficerSignature, setLoanOfficerSignature] = useState("");
    const [groupChairSignature, setGroupChairSignature] = useState("");
    const [msg, setMsg] = useState("");

    const setField = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const setMember = (index, field, value) => {
        const updated = [...members];
        updated[index] = { ...updated[index], [field]: value };
        setMembers(updated);
    };

    const addMember = () => setMembers([...members, { ...emptyMember }]);
    const removeMember = (i) => setMembers(members.filter((_, idx) => idx !== i));

    const submit = async (e) => {
        e.preventDefault();
        const validMembers = members.filter(m => m.name.trim());
        try {
            await API.post("/group-registrations", {
                ...form,
                agreedSavingsContribution: form.agreedSavingsContribution ? Number(form.agreedSavingsContribution) : null,
                membersJson: JSON.stringify(validMembers),
                signaturesJson: JSON.stringify({ loanOfficerSignature, groupChairSignature }),
            });
            setMsg("✅ Group registered successfully!");
        } catch (err) {
            console.error("Save Error:", err.response?.data || err);
            setMsg("❌ Failed to save: " + (err.response?.data?.message || err.message));
        }
    };

    return (
        <div className="page">
            <div className="form-doc-header">
                <div className="form-doc-logo">🏦 microloan<br /><span>foundation</span></div>
                <div>
                    <h2>Group Registration Form</h2>
                    <p className="subtitle">Register a new lending group with its members</p>
                </div>
            </div>

            <form className="card" onSubmit={submit}>
                <div className="form-section-title">Part 1 — Group Details</div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Group Name</label>
                        <input name="groupName" value={form.groupName} onChange={setField} required placeholder="Group name" />
                    </div>
                    <div className="form-group">
                        <label>Date</label>
                        <input type="date" name="date" value={form.date} onChange={setField} />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Group Location</label>
                        <input name="groupLocation" value={form.groupLocation} onChange={setField} placeholder="Location" />
                    </div>
                    <div className="form-group">
                        <label>Centre</label>
                        <input name="centre" value={form.centre} onChange={setField} placeholder="Centre name" />
                    </div>
                </div>

                <div className="form-section-title">Member Details</div>
                <div className="member-table-wrapper">
                    <table className="member-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Name</th>
                                <th>Age</th>
                                <th>Business</th>
                                <th>Loan Requested (USD)</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {members.map((m, i) => (
                                <tr key={i}>
                                    <td style={{ color: "var(--text-muted)", textAlign: "center" }}>{i + 1}</td>
                                    <td><input value={m.name} onChange={e => setMember(i, "name", e.target.value)} placeholder="Full name" /></td>
                                    <td><input type="number" value={m.age} onChange={e => setMember(i, "age", e.target.value)} placeholder="Age" style={{ width: "70px" }} /></td>
                                    <td><input value={m.business} onChange={e => setMember(i, "business", e.target.value)} placeholder="Type of business" /></td>
                                    <td><input type="number" value={m.loanRequested} onChange={e => setMember(i, "loanRequested", e.target.value)} placeholder="0.00" /></td>
                                    <td><button type="button" onClick={() => removeMember(i)} className="remove-row-btn">✕</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <button type="button" className="btn-secondary" onClick={addMember} style={{ marginTop: "0.5rem" }}>
                    + Add Member
                </button>

                <div className="form-section-title" style={{ marginTop: "1.5rem" }}>Loan Officer & Savings</div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Loan Officer</label>
                        <input name="loanOfficer" value={form.loanOfficer} onChange={setField} placeholder="Officer name" />
                    </div>
                    <div className="form-group">
                        <label>Agreed Savings Round Contribution (USD)</label>
                        <input type="number" name="agreedSavingsContribution" value={form.agreedSavingsContribution} onChange={setField} placeholder="0.00" />
                    </div>
                </div>

                {/* Signatures */}
                <div className="form-section-title">Signatures</div>
                <p style={{ fontSize: "0.82rem", color: "#90CAF9", marginBottom: "1rem" }}>
                    Signatories can draw their signature or upload a photo of their signature.
                </p>
                <div className="sig-approvers-grid">
                    <div className="sig-approver-block">
                        <SignatureField
                            label="Loan Officer Signature"
                            value={loanOfficerSignature}
                            onChange={setLoanOfficerSignature}
                        />
                    </div>
                    <div className="sig-approver-block">
                        <SignatureField
                            label="Group Chairperson Signature"
                            value={groupChairSignature}
                            onChange={setGroupChairSignature}
                        />
                    </div>
                </div>

                <button type="submit" className="btn-primary">Register Group</button>
                {msg && <p className="msg">{msg}</p>}
            </form>
        </div>
    );
}

export default GroupRegistration;
