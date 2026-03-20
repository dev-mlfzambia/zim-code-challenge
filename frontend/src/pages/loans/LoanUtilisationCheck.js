import React, { useState } from "react";
import API from "../../api/api";
import SignatureField from "../../components/shared/SignatureField";
import "../Forms.css";

function LoanUtilisationCheck() {
    const today = new Date().toISOString().slice(0, 10);
    const [form, setForm] = useState({
        clientName: "", groupName: "", centreName: "", location: "",
        typeOfBusiness: "", areaOfOperation: "", businessCycle: "",
        amountBorrowed: "", usedForBusiness: "Yes",
        ecocashBalance: "", cashAtHand: "", customersSellingTo: "",
        salesToDate: "", nextRepaymentDate: "",
        ltoOfficerName: "", ltoComments: "",
        clientSignatureDate: today, ltoSignatureDate: today,
    });
    const [clientSignature, setClientSignature] = useState("");
    const [ltoSignature, setLtoSignature] = useState("");
    const [msg, setMsg] = useState("");

    const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        try {
            await API.post("/loan-utilisation-checks", {
                ...form,
                amountBorrowed: form.amountBorrowed ? Number(form.amountBorrowed) : null,
                ecocashBalance: form.ecocashBalance ? Number(form.ecocashBalance) : null,
                cashAtHand: form.cashAtHand ? Number(form.cashAtHand) : null,
                signaturesJson: JSON.stringify({ clientSignature, ltoSignature }),
            });
            setMsg("✅ Loan Utilisation Check saved!");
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
                    <h2>Loan Utilisation Check</h2>
                    <p className="subtitle">Verify loan is being used appropriately for business</p>
                </div>
            </div>

            <form className="card" onSubmit={submit}>
                <div className="form-section-title">Client & Group Information</div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Client Name</label>
                        <input name="clientName" value={form.clientName} onChange={set} required placeholder="Full name" />
                    </div>
                    <div className="form-group">
                        <label>Group Name</label>
                        <input name="groupName" value={form.groupName} onChange={set} placeholder="Group name" />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Centre Name</label>
                        <input name="centreName" value={form.centreName} onChange={set} placeholder="Centre" />
                    </div>
                    <div className="form-group">
                        <label>Location</label>
                        <input name="location" value={form.location} onChange={set} placeholder="Location" />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Type of Business</label>
                        <input name="typeOfBusiness" value={form.typeOfBusiness} onChange={set} placeholder="e.g. Retail, Farming" />
                    </div>
                    <div className="form-group">
                        <label>Area of Operation</label>
                        <input name="areaOfOperation" value={form.areaOfOperation} onChange={set} placeholder="Area" />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Business Cycle</label>
                        <input name="businessCycle" value={form.businessCycle} onChange={set} placeholder="e.g. Daily, Weekly" />
                    </div>
                    <div className="form-group">
                        <label>Amount Borrowed (USD)</label>
                        <input type="number" name="amountBorrowed" value={form.amountBorrowed} onChange={set} placeholder="0.00" />
                    </div>
                </div>
                <div className="form-group">
                    <label>Was the loan used for business?</label>
                    <div className="radio-group">
                        {["Yes", "No"].map(v => (
                            <label key={v} className="radio-label">
                                <input type="radio" name="usedForBusiness" value={v} checked={form.usedForBusiness === v} onChange={set} />
                                {v}
                            </label>
                        ))}
                    </div>
                </div>

                <div className="form-section-title">Financial Snapshot at Time of Visit</div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Ecocash Balance (USD)</label>
                        <input type="number" name="ecocashBalance" value={form.ecocashBalance} onChange={set} placeholder="0.00" />
                    </div>
                    <div className="form-group">
                        <label>Cash at Hand (USD)</label>
                        <input type="number" name="cashAtHand" value={form.cashAtHand} onChange={set} placeholder="0.00" />
                    </div>
                </div>
                <div className="form-group">
                    <label>Customers They Are Selling To</label>
                    <input name="customersSellingTo" value={form.customersSellingTo} onChange={set} placeholder="Describe customer base" />
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Sales to Date (USD)</label>
                        <input name="salesToDate" value={form.salesToDate} onChange={set} placeholder="e.g. $15,000" />
                    </div>
                    <div className="form-group">
                        <label>Next Repayment Date</label>
                        <input type="date" name="nextRepaymentDate" value={form.nextRepaymentDate} onChange={set} />
                    </div>
                </div>

                <div className="form-section-title">LTO Comments</div>
                <div className="form-group">
                    <label>LTO Officer Name</label>
                    <input name="ltoOfficerName" value={form.ltoOfficerName} onChange={set} placeholder="Officer's full name" />
                </div>
                <div className="form-group">
                    <label>Comments</label>
                    <textarea name="ltoComments" value={form.ltoComments} onChange={set} rows={5} placeholder="Detailed observations and notes..." />
                </div>

                {/* Signatures */}
                <div className="form-section-title">Signatures</div>
                <p style={{ fontSize: "0.82rem", color: "#90CAF9", marginBottom: "1rem" }}>
                    Each party can draw their signature or upload a photo of their signature.
                </p>
                <div className="sig-approvers-grid">
                    <div className="sig-approver-block">
                        <div className="form-group">
                            <label>Client Signature Date</label>
                            <input type="date" name="clientSignatureDate" value={form.clientSignatureDate} onChange={set} />
                        </div>
                        <SignatureField
                            label="Client Signature"
                            value={clientSignature}
                            onChange={setClientSignature}
                        />
                    </div>
                    <div className="sig-approver-block">
                        <div className="form-group">
                            <label>LTO Signature Date</label>
                            <input type="date" name="ltoSignatureDate" value={form.ltoSignatureDate} onChange={set} />
                        </div>
                        <SignatureField
                            label="LTO Officer Signature"
                            value={ltoSignature}
                            onChange={setLtoSignature}
                        />
                    </div>
                </div>

                <button type="submit" className="btn-primary">Submit Loan Utilisation Check</button>
                {msg && <p className="msg">{msg}</p>}
            </form>
        </div>
    );
}

export default LoanUtilisationCheck;
