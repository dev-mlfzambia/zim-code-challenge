import React, { useState } from "react";
import API from "../../api/api";
import SignatureField from "../../components/shared/SignatureField";
import "../Forms.css";
const BUSINESS_QUESTIONS = [
    "What product do you sell?",
    "Where should you go to get this product?",
    "Where should I sell this product?",
    "Are there a lot of other people selling the same product? If so, from where are the sellers?",
    "Are there a lot of other people selling it? Is there a lot of Demand for the product monthly? Circle one.",
    "Is there a lot of Demand for the product? What are my sales (weekly, fortnightly, or monthly)?",
    "What profit will I make (weekly, fortnightly, or monthly)?",
    "What are my sales (weekly, fortnightly, or monthly)?",
    "At what price shall I sell?",
    "What is the suitability of the member with regard to business experience and character?",
];

const RECOMMENDERS = [
    { key: "1a", label: "1a — Group Chairperson" },
    { key: "1b", label: "1b — Group Secretary" },
    { key: "1c", label: "1c — Group Member" },
    { key: "1d", label: "1d — Group Member" },
    { key: "2a", label: "2a — Group Member" },
    { key: "2b", label: "2b — Group Member" },
    { key: "3",  label: "3 — Centre Secretary" },
    { key: "4",  label: "4" },
    { key: "5",  label: "5" },
    { key: "6",  label: "6 — Loan Officer (Check by)" },
];

function IndividualLoanApplication() {
    const today = new Date().toISOString().slice(0, 10);

    const [form, setForm] = useState({
        clientType: "new",
        name: "", address: "", centreName: "", groupName: "",
        loanCycle: "", noOfOrphans: "", savingBalance: "",
        phoneNo: "", dateOfBirth: "", businessAddress: "",
        memberRefNo: "", vulnerable: "No",
        loanAmountAgreed: "", interestRate: "", repaymentPeriod: "",
        noOfInstallments: "", interestAmount: "", loanAmountWithInterest: "",
        signedDate: today,
    });

    const [businessPlan, setBusinessPlan] = useState(
        Object.fromEntries(BUSINESS_QUESTIONS.map((_, i) => [`q${i + 1}`, ""]))
    );

    const [recommenders, setRecommenders] = useState(
        Object.fromEntries(RECOMMENDERS.map(r => [r.key, ""]))
    );

    // Signature values keyed by recommender key
    const [signatures, setSignatures] = useState(
        Object.fromEntries(RECOMMENDERS.map(r => [`sig_${r.key}`, ""]))
    );

    const [clientSignature, setClientSignature] = useState("");
    const [msg, setMsg] = useState("");

    const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const setBP = (k, v) => setBusinessPlan({ ...businessPlan, [k]: v });
    const setRec = (k, v) => setRecommenders({ ...recommenders, [k]: v });
    const setSig = (k, v) => setSignatures(prev => ({ ...prev, [k]: v }));

    const submit = async (e) => {
        e.preventDefault();
        try {
            await API.post("/loan-applications", {
                ...form,
                savingBalance: form.savingBalance ? Number(form.savingBalance) : null,
                loanAmountAgreed: form.loanAmountAgreed ? Number(form.loanAmountAgreed) : null,
                interestAmount: form.interestAmount ? Number(form.interestAmount) : null,
                loanAmountWithInterest: form.loanAmountWithInterest ? Number(form.loanAmountWithInterest) : null,
                businessPlanAnswersJson: JSON.stringify(businessPlan),
                recommendedByJson: JSON.stringify(recommenders),
                signaturesJson: JSON.stringify({ ...signatures, clientSignature }),
            });
            setMsg("✅ Loan application submitted successfully!");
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
                    <h2>Individual Loan Application</h2>
                    <p className="subtitle">Client registration and individual loan application form</p>
                </div>
            </div>

            <form className="card" onSubmit={submit}>
                {/* Client Type */}
                <div className="form-section-title">Client Type</div>
                <div className="radio-group">
                    {[
                        { value: "new", label: "New Client" },
                        { value: "returning", label: "Returning client (less than 10 months)" },
                        { value: "previous_loan", label: "Previous Loan Amount" },
                        { value: "ongoing", label: "Ongoing Client" },
                        { value: "vulnerable", label: "Vulnerable" },
                    ].map(opt => (
                        <label key={opt.value} className="radio-label">
                            <input type="radio" name="clientType" value={opt.value}
                                checked={form.clientType === opt.value} onChange={set} />
                            {opt.label}
                        </label>
                    ))}
                </div>

                {/* Personal Details */}
                <div className="form-section-title">Personal Details</div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Full Name</label>
                        <input name="name" value={form.name} onChange={set} required placeholder="Full name" />
                    </div>
                    <div className="form-group">
                        <label>Date of Birth</label>
                        <input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={set} />
                    </div>
                </div>
                <div className="form-group">
                    <label>Address</label>
                    <input name="address" value={form.address} onChange={set} placeholder="Home address" />
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Centre Name</label>
                        <input name="centreName" value={form.centreName} onChange={set} placeholder="Centre" />
                    </div>
                    <div className="form-group">
                        <label>Group Name</label>
                        <input name="groupName" value={form.groupName} onChange={set} placeholder="Group" />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Loan Cycle</label>
                        <input name="loanCycle" value={form.loanCycle} onChange={set} placeholder="e.g. 1st, 2nd..." />
                    </div>
                    <div className="form-group">
                        <label>Member Ref No.</label>
                        <input name="memberRefNo" value={form.memberRefNo} onChange={set} placeholder="Reference number" />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>No. of Orphans</label>
                        <input name="noOfOrphans" value={form.noOfOrphans} onChange={set} placeholder="0" />
                    </div>
                    <div className="form-group">
                        <label>Saving Balance (USD)</label>
                        <input type="number" name="savingBalance" value={form.savingBalance} onChange={set} placeholder="0.00" />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Phone No.</label>
                        <input name="phoneNo" value={form.phoneNo} onChange={set} placeholder="0712..." />
                    </div>
                    <div className="form-group">
                        <label>Business Address</label>
                        <input name="businessAddress" value={form.businessAddress} onChange={set} placeholder="Business location" />
                    </div>
                </div>
                <div className="form-group">
                    <label>Vulnerable?</label>
                    <div className="radio-group">
                        {["Yes", "No"].map(v => (
                            <label key={v} className="radio-label">
                                <input type="radio" name="vulnerable" value={v} checked={form.vulnerable === v} onChange={set} />
                                {v}
                            </label>
                        ))}
                    </div>
                </div>

                {/* Business Plan */}
                <div className="form-section-title">Business Plan Assessment</div>
                {BUSINESS_QUESTIONS.map((q, i) => (
                    <div className="form-group" key={i}>
                        <label>{i + 1}. {q}</label>
                        <input
                            value={businessPlan[`q${i + 1}`]}
                            onChange={e => setBP(`q${i + 1}`, e.target.value)}
                            placeholder="Answer..."
                        />
                    </div>
                ))}

                {/* Loan Terms */}
                <div className="form-section-title">Loan Details Agreed After Negotiation</div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Loan Amount Agreed (USD)</label>
                        <input type="number" name="loanAmountAgreed" value={form.loanAmountAgreed} onChange={set} placeholder="0.00" />
                    </div>
                    <div className="form-group">
                        <label>Interest Rate (%)</label>
                        <input name="interestRate" value={form.interestRate} onChange={set} placeholder="e.g. 3%" />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Repayment Period</label>
                        <input name="repaymentPeriod" value={form.repaymentPeriod} onChange={set} placeholder="e.g. 4 months" />
                    </div>
                    <div className="form-group">
                        <label>No. of Installments</label>
                        <input name="noOfInstallments" value={form.noOfInstallments} onChange={set} placeholder="e.g. 16" />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Interest Amount (USD)</label>
                        <input type="number" name="interestAmount" value={form.interestAmount} onChange={set} placeholder="0.00" />
                    </div>
                    <div className="form-group">
                        <label>Loan Amount with Interest (USD)</label>
                        <input type="number" name="loanAmountWithInterest" value={form.loanAmountWithInterest} onChange={set} placeholder="0.00" />
                    </div>
                </div>

                {/* Recommenders / Signatures */}
                <div className="form-section-title">Recommended By (Signatures)</div>
                <p style={{ fontSize: "0.82rem", color: "#90CAF9", marginBottom: "1rem" }}>
                    Each recommender can draw their signature directly or upload a photo of their signature.
                </p>
                <div className="sig-approvers-grid">
                    {RECOMMENDERS.map(r => (
                        <div key={r.key} className="sig-approver-block">
                            <div className="form-group">
                                <label>{r.label}</label>
                                <input
                                    value={recommenders[r.key]}
                                    onChange={e => setRec(r.key, e.target.value)}
                                    placeholder="Full name"
                                />
                            </div>
                            <SignatureField
                                label="Signature"
                                value={signatures[`sig_${r.key}`]}
                                onChange={(val) => setSig(`sig_${r.key}`, val)}
                            />
                        </div>
                    ))}
                </div>

                {/* Client Signature */}
                <div className="form-section-title">Client Signature</div>
                <div className="form-row" style={{ alignItems: "flex-start" }}>
                    <div className="form-group" style={{ maxWidth: "200px" }}>
                        <label>Date Signed</label>
                        <input type="date" name="signedDate" value={form.signedDate} onChange={set} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <SignatureField
                            label="Client Signature"
                            value={clientSignature}
                            onChange={setClientSignature}
                        />
                    </div>
                </div>

                <button type="submit" className="btn-primary">Submit Loan Application</button>
                {msg && <p className="msg">{msg}</p>}
            </form>
        </div>
    );
}

export default IndividualLoanApplication;
