import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/api";
import { getGroupLoanApplications } from "../../api/api";
import SignatureField from "../../components/shared/SignatureField";
import "../Forms.css";

const emptyMember = {
    name: "", memberRef: "", previousLoanAmount: "", vulnerable: "No",
    noOfDependants: "", noOfOrphans: "", ecocashNo: "", clientLC: "",
    savingBalance: "", purposeOfLoan: "", loanAmountAgreed: "",
    noOfInstallments: "", interestRate: "", loanInterest: "",
    loanPlusInterest: "", repaymentInstallment: "", expectedSavingsInstallment: "",
};

const APPROVERS = [
    { nameKey: "centreChair",     dateKey: "centreChairDate",     sigKey: "centreChairSig",     label: "Approved by Centre Chair" },
    { nameKey: "centreSecretary", dateKey: "centreSecretaryDate", sigKey: "centreSecretarySig", label: "Approved by Centre Secretary" },
    { nameKey: "centreTreasurer", dateKey: "centreTreasurerDate", sigKey: "centreTreasurerSig", label: "Approved by Centre Treasurer" },
    { nameKey: "branchManager",   dateKey: "branchManagerDate",   sigKey: "branchManagerSig",   label: "Checked by Branch Manager" },
    { nameKey: "loanOfficer",     dateKey: "loanOfficerDate",     sigKey: "loanOfficerSig",     label: "Prepared by (Loan Officer)" },
    { nameKey: "regionalManager", dateKey: "regionalManagerDate", sigKey: "regionalManagerSig", label: "Checked by Regional Manager" },
];

function GroupLoanApplication() {
    const today = new Date().toISOString().slice(0, 10);
    const [form, setForm] = useState({
        groupName: "", centreName: "", branch: "",
        proposedDisbursementDate: today,
        centreChair: "", centreSecretary: "", centreTreasurer: "",
        branchManager: "", loanOfficer: "", regionalManager: "",
        centreChairDate: today, centreSecretaryDate: today,
        centreTreasurerDate: today, branchManagerDate: today,
        loanOfficerDate: today, regionalManagerDate: today,
    });
    const [members, setMembers] = useState(
        Array.from({ length: 5 }, () => ({ ...emptyMember }))
    );
    const [signatures, setSignatures] = useState(
        Object.fromEntries(APPROVERS.map(a => [a.sigKey, ""]))
    );
    const [msg, setMsg] = useState("");
    const [submissions, setSubmissions] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        getGroupLoanApplications()
            .then(res => setSubmissions(res.data || []))
            .catch(() => {});
    }, [msg]); // refresh list after a new submission

    const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const setSig = (key, val) => setSignatures(prev => ({ ...prev, [key]: val }));
    const setMember = (i, field, value) => {
        const updated = [...members];
        updated[i] = { ...updated[i], [field]: value };
        setMembers(updated);
    };
    const addMember = () => setMembers([...members, { ...emptyMember }]);
    const removeMember = (i) => setMembers(members.filter((_, idx) => idx !== i));

    const calcRow = (i) => {
        const m = members[i];
        const loan = Number(m.loanAmountAgreed) || 0;
        const interest = Number(m.loanInterest) || 0;
        const total = loan + interest;
        if (total > 0) setMember(i, "loanPlusInterest", total.toFixed(2));
    };

    const totals = {
        loanAmountAgreed: members.reduce((s, m) => s + (Number(m.loanAmountAgreed) || 0), 0),
        loanPlusInterest: members.reduce((s, m) => s + (Number(m.loanPlusInterest) || 0), 0),
        repaymentInstallment: members.reduce((s, m) => s + (Number(m.repaymentInstallment) || 0), 0),
    };

    const submit = async (e) => {
        e.preventDefault();
        const validMembers = members.filter(m => m.name.trim());
        try {
            await API.post("/group-loan-applications", {
                ...form,
                membersJson: JSON.stringify(validMembers),
                signaturesJson: JSON.stringify(signatures),
            });
            setMsg("✅ Group Loan Application submitted successfully!");
        } catch (err) {
            console.error("Save Error:", err.response?.data || err);
            setMsg("❌ Failed to save: " + (err.response?.data?.message || err.message));
        }
    };

    const MembCol = ({ i, field, placeholder, type = "text", small }) => (
        <input
            type={type}
            value={members[i][field]}
            onChange={e => setMember(i, field, e.target.value)}
            onBlur={() => ["loanAmountAgreed", "loanInterest"].includes(field) && calcRow(i)}
            placeholder={placeholder || ""}
            style={small ? { width: "80px" } : {}}
        />
    );

    return (
        <div className="page">
            {/* Previous submissions */}
            {submissions.length > 0 && (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <div className="form-section-title">My Submissions</div>
                    <table className="member-table" style={{ fontSize: '0.85rem' }}>
                        <thead>
                            <tr>
                                <th>Group</th><th>Centre</th><th>Submitted</th><th>Status</th><th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {submissions.map(s => (
                                <tr key={s.id}>
                                    <td>{s.groupName}</td>
                                    <td>{s.centreName || '—'}</td>
                                    <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <span style={{
                                            padding: '2px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700,
                                            background: s.status === 'approved' ? '#1B5E20' : s.status === 'rejected' ? '#B71C1C' : '#E65100',
                                            color: '#fff'
                                        }}>
                                            {s.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className="btn-outline"
                                            style={{ padding: '3px 14px', fontSize: '0.8rem' }}
                                            onClick={() => navigate(`/group-loan/${s.id}`)}>
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="form-doc-header">
                <div className="form-doc-logo">🏦 microloan<br /><span>foundation</span></div>
                <div>
                    <h2>Group Loan Application Form</h2>
                    <p className="subtitle">B.5.7 — Record loan application details for all group members</p>
                </div>
            </div>

            <form onSubmit={submit}>
                <div className="card">
                    <div className="form-section-title">Group Header</div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Group Name</label>
                            <input name="groupName" value={form.groupName} onChange={set} placeholder="Group name" required />
                        </div>
                        <div className="form-group">
                            <label>Centre Name</label>
                            <input name="centreName" value={form.centreName} onChange={set} placeholder="Centre" />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Branch</label>
                            <input name="branch" value={form.branch} onChange={set} placeholder="Branch" />
                        </div>
                        <div className="form-group">
                            <label>Proposed Disbursement Date</label>
                            <input type="date" name="proposedDisbursementDate" value={form.proposedDisbursementDate} onChange={set} />
                        </div>
                    </div>
                </div>

                {/* Member table */}
                <div className="card" style={{ overflowX: "auto" }}>
                    <div className="form-section-title">Member Loan Details</div>
                    <table className="member-table gla-table">
                        <thead>
                            <tr>
                                <th>#</th><th>Name</th><th>Mbr Ref</th><th>Prev Loan</th>
                                <th>Vuln?</th><th>Depend.</th><th>Orphans</th><th>Ecocash No.</th>
                                <th>Client LC</th><th>Saving Bal.</th><th>Purpose</th><th>Loan Amount</th>
                                <th>Installments</th><th>Rate %</th><th>Interest</th><th>Loan+Int</th>
                                <th>Repayment</th><th>Exp. Savings</th><th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {members.map((m, i) => (
                                <tr key={i}>
                                    <td style={{ textAlign: "center", color: "var(--text-muted)" }}>{i + 1}</td>
                                    <td><MembCol i={i} field="name" placeholder="Full name" /></td>
                                    <td><MembCol i={i} field="memberRef" placeholder="Ref" small /></td>
                                    <td><MembCol i={i} field="previousLoanAmount" type="number" placeholder="0" small /></td>
                                    <td>
                                        <select value={m.vulnerable} onChange={e => setMember(i, "vulnerable", e.target.value)} style={{ width: "65px" }}>
                                            <option>No</option><option>Yes</option>
                                        </select>
                                    </td>
                                    <td><MembCol i={i} field="noOfDependants" type="number" small /></td>
                                    <td><MembCol i={i} field="noOfOrphans" type="number" small /></td>
                                    <td><MembCol i={i} field="ecocashNo" placeholder="07..." /></td>
                                    <td><MembCol i={i} field="clientLC" small /></td>
                                    <td><MembCol i={i} field="savingBalance" type="number" placeholder="0" small /></td>
                                    <td><MembCol i={i} field="purposeOfLoan" placeholder="Purpose" /></td>
                                    <td><MembCol i={i} field="loanAmountAgreed" type="number" placeholder="0" small /></td>
                                    <td><MembCol i={i} field="noOfInstallments" type="number" small /></td>
                                    <td><MembCol i={i} field="interestRate" placeholder="%" small /></td>
                                    <td><MembCol i={i} field="loanInterest" type="number" placeholder="0" small /></td>
                                    <td><MembCol i={i} field="loanPlusInterest" type="number" placeholder="0" small /></td>
                                    <td><MembCol i={i} field="repaymentInstallment" type="number" placeholder="0" small /></td>
                                    <td><MembCol i={i} field="expectedSavingsInstallment" type="number" placeholder="0" small /></td>
                                    <td><button type="button" onClick={() => removeMember(i)} className="remove-row-btn">✕</button></td>
                                </tr>
                            ))}
                            <tr className="totals-row">
                                <td colSpan={11} style={{ textAlign: "right", fontWeight: 600, color: "var(--primary-hover)" }}>TOTAL</td>
                                <td><strong>${totals.loanAmountAgreed.toLocaleString()}</strong></td>
                                <td colSpan={3}></td>
                                <td><strong>${totals.loanPlusInterest.toLocaleString()}</strong></td>
                                <td><strong>${totals.repaymentInstallment.toLocaleString()}</strong></td>
                                <td></td><td></td>
                            </tr>
                        </tbody>
                    </table>
                    <button type="button" className="btn-secondary" onClick={addMember} style={{ marginTop: "0.75rem" }}>
                        + Add Member
                    </button>
                </div>

                {/* Approval Signatures */}
                <div className="card">
                    <div className="form-section-title">Approval Signatures</div>
                    <p style={{ fontSize: "0.82rem", color: "#90CAF9", marginBottom: "1rem" }}>
                        Each signatory can draw their signature or upload a photo of their signature.
                    </p>
                    <div className="sig-approvers-grid">
                        {APPROVERS.map(a => (
                            <div key={a.sigKey} className="sig-approver-block">
                                <div className="form-group">
                                    <label>{a.label} — Name</label>
                                    <input name={a.nameKey} value={form[a.nameKey]} onChange={set} placeholder="Full name" />
                                </div>
                                <div className="form-group">
                                    <label>Date</label>
                                    <input type="date" name={a.dateKey} value={form[a.dateKey]} onChange={set} />
                                </div>
                                <SignatureField
                                    label="Signature"
                                    value={signatures[a.sigKey]}
                                    onChange={(val) => setSig(a.sigKey, val)}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <button type="submit" className="btn-primary">Submit Group Loan Application</button>
                {msg && <p className="msg">{msg}</p>}
            </form>
        </div>
    );
}

export default GroupLoanApplication;
