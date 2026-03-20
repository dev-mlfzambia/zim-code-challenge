import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGroupLoanApplication } from '../../api/api';
import '../Forms.css';

const APPROVERS = [
    { nameKey: 'centreChair',     label: 'Centre Chair' },
    { nameKey: 'centreSecretary', label: 'Centre Secretary' },
    { nameKey: 'centreTreasurer', label: 'Centre Treasurer' },
    { nameKey: 'branchManager',   label: 'Branch Manager' },
    { nameKey: 'loanOfficer',     label: 'Loan Officer' },
    { nameKey: 'regionalManager', label: 'Regional Manager' },
];

const statusColor = { approved: '#2E7D32', rejected: '#C62828', pending: '#E65100' };
const field = (label, value) => value ? (
    <div className="form-group" style={{ marginBottom: '0.5rem' }}>
        <label style={{ fontSize: '0.75rem', color: '#90CAF9', marginBottom: '2px' }}>{label}</label>
        <div style={{ fontSize: '0.95rem' }}>{value}</div>
    </div>
) : null;

function GroupLoanApplicationDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getGroupLoanApplication(id)
            .then(res => setApp(res.data))
            .catch(() => setError('Could not load this application.'))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <div className="page" style={{ padding: '2rem', color: '#90CAF9' }}>Loading...</div>;
    if (error || !app) return (
        <div className="page" style={{ padding: '2rem' }}>
            <p style={{ color: '#EF5350' }}>{error || 'Application not found.'}</p>
            <button className="btn-outline" onClick={() => navigate('/group-loan')}>← Back</button>
        </div>
    );

    const members = (() => { try { return JSON.parse(app.membersJson) || []; } catch { return []; } })();
    const sigs = (() => { try { return JSON.parse(app.signaturesJson) || {}; } catch { return {}; } })();

    const totals = {
        loan: members.reduce((s, m) => s + (Number(m.loanAmountAgreed) || 0), 0),
        total: members.reduce((s, m) => s + (Number(m.loanPlusInterest) || 0), 0),
        repayment: members.reduce((s, m) => s + (Number(m.repaymentInstallment) || 0), 0),
    };

    return (
        <div className="page">
            <div className="form-doc-header">
                <div className="form-doc-logo">🏦 microloan<br /><span>foundation</span></div>
                <div>
                    <h2>Group Loan Application</h2>
                    <p className="subtitle">
                        {app.groupName} — submitted {new Date(app.createdAt).toLocaleDateString()}
                        <span style={{ marginLeft: '1rem', fontWeight: 700, color: statusColor[app.status] || '#888', textTransform: 'capitalize' }}>
                            ● {app.status}
                        </span>
                    </p>
                </div>
                <button className="btn-outline" onClick={() => navigate('/group-loan')} style={{ marginLeft: 'auto', alignSelf: 'flex-start' }}>
                    ← Back
                </button>
            </div>

            {/* Header details */}
            <div className="card">
                <div className="form-section-title">Group Details</div>
                <div className="form-row">
                    {field('Group Name', app.groupName)}
                    {field('Centre Name', app.centreName)}
                    {field('Branch', app.branch)}
                    {field('Proposed Disbursement', app.proposedDisbursementDate)}
                </div>
            </div>

            {/* Member table */}
            <div className="card" style={{ overflowX: 'auto' }}>
                <div className="form-section-title">Member Loan Details ({members.length} members)</div>
                <table className="member-table gla-table" style={{ fontSize: '0.82rem' }}>
                    <thead>
                        <tr>
                            <th>#</th><th>Name</th><th>Mbr Ref</th><th>Prev Loan</th>
                            <th>Vuln?</th><th>Depend.</th><th>Orphans</th><th>Ecocash</th>
                            <th>LC</th><th>Saving</th><th>Purpose</th><th>Loan Amt</th>
                            <th>Install.</th><th>Rate %</th><th>Interest</th><th>Loan+Int</th>
                            <th>Repayment</th><th>Exp. Savings</th>
                        </tr>
                    </thead>
                    <tbody>
                        {members.map((m, i) => (
                            <tr key={i}>
                                <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{i + 1}</td>
                                <td>{m.name}</td><td>{m.memberRef}</td><td>{m.previousLoanAmount}</td>
                                <td>{m.vulnerable}</td><td>{m.noOfDependants}</td><td>{m.noOfOrphans}</td>
                                <td>{m.ecocashNo}</td><td>{m.clientLC}</td><td>{m.savingBalance}</td>
                                <td>{m.purposeOfLoan}</td><td>${Number(m.loanAmountAgreed || 0).toLocaleString()}</td>
                                <td>{m.noOfInstallments}</td><td>{m.interestRate}</td>
                                <td>${Number(m.loanInterest || 0).toLocaleString()}</td>
                                <td>${Number(m.loanPlusInterest || 0).toLocaleString()}</td>
                                <td>${Number(m.repaymentInstallment || 0).toLocaleString()}</td>
                                <td>{m.expectedSavingsInstallment}</td>
                            </tr>
                        ))}
                        <tr className="totals-row">
                            <td colSpan={11} style={{ textAlign: 'right', fontWeight: 700 }}>TOTAL</td>
                            <td><strong>${totals.loan.toLocaleString()}</strong></td>
                            <td colSpan={3}></td>
                            <td><strong>${totals.total.toLocaleString()}</strong></td>
                            <td><strong>${totals.repayment.toLocaleString()}</strong></td>
                            <td></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Approver signatures */}
            <div className="card">
                <div className="form-section-title">Approval Signatures</div>
                <div className="sig-approvers-grid">
                    {APPROVERS.map(a => {
                        const sigData = sigs[`${a.nameKey}Sig`];
                        return (
                            <div key={a.nameKey} className="sig-approver-block">
                                <p style={{ fontSize: '0.78rem', color: '#90CAF9', marginBottom: '0.3rem', fontWeight: 600 }}>{a.label}</p>
                                {field('Name', app[a.nameKey])}
                                {field('Date', app[`${a.nameKey}Date`])}
                                {sigData
                                    ? <img src={sigData} alt={`${a.label} signature`} style={{ maxWidth: '160px', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', marginTop: '0.3rem' }} />
                                    : <p style={{ fontSize: '0.75rem', color: '#555' }}>No signature</p>
                                }
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default GroupLoanApplicationDetail;
