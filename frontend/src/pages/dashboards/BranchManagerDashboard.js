import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getBranchStats, getBranchGroups, getBranchLoanOfficers, getBranchPendingLoans, approveLoan, rejectLoan, getArrears } from '../../api/api';
import '../dashboards/Dashboard.css';

const BranchManagerDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState({ totalGroups: 0, totalClients: 0, activeLoans: 0, pendingApprovals: 0 });
    const [groups, setGroups] = useState([]);
    const [loanOfficers, setLoanOfficers] = useState([]);
    const [pendingLoans, setPendingLoans] = useState([]);
    const [arrears, setArrears] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchData = React.useCallback(async () => {
        if (!user) return;
        setLoading(true);
        setError('');
        try {
            const [statsRes, groupsRes, officersRes, loansRes, arrearsRes] = await Promise.allSettled([
                getBranchStats(user.branch_id),
                getBranchGroups(user.branch_id),
                getBranchLoanOfficers(user.branch_id),
                getBranchPendingLoans(user.branch_id),
                getArrears(user.branch_id)
            ]);
            if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
            if (groupsRes.status === 'fulfilled') setGroups(groupsRes.value.data);
            if (officersRes.status === 'fulfilled') setLoanOfficers(officersRes.value.data);
            if (loansRes.status === 'fulfilled') setPendingLoans(loansRes.value.data);
            if (arrearsRes.status === 'fulfilled') setArrears(arrearsRes.value.data);
        } catch (err) {
            setError('Some dashboard data could not be loaded. The system is still operational.');
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleApproveLoan = async (loanId) => {
        try {
            await approveLoan(loanId);
            fetchData();
        } catch (err) { setError('Failed to approve loan.'); }
    };

    const handleRejectLoan = async (loanId) => {
        try {
            await rejectLoan(loanId);
            fetchData();
        } catch (err) { setError('Failed to reject loan.'); }
    };


    const statCards = [
        { icon: '🏘️', label: 'Total Groups', value: stats.totalGroups ?? 0 },
        { icon: '👥', label: 'Total Clients', value: stats.totalClients ?? 0 },
        { icon: '💰', label: 'Active Loans', value: stats.activeLoans ?? 0 },
        { icon: '⏳', label: 'Pending Approvals', value: stats.pendingApprovals ?? 0 },
    ];

    return (
        <div className="bm-page">
            <div className="bm-hero">
                <h1>Branch Manager Dashboard 📊</h1>
                <p>Welcome, {user?.name || user?.email} · {user?.branch?.name || 'Branch'}</p>
            </div>

            <div className="bm-body">
                {error && <p className="error-message">{error}</p>}
                {loading && <p style={{ color: '#90CAF9', padding: '1rem 0' }}>⏳ Loading dashboard data...</p>}

                {/* Stats Row */}
                <div className="bm-stats">
                    {statCards.map((s, i) => (
                        <div className="bm-stat-card" key={i}>
                            <div className="bm-stat-icon">{s.icon}</div>
                            <div className="bm-stat-label">{s.label}</div>
                            <div className="bm-stat-value">{s.value}</div>
                        </div>
                    ))}
                </div>

                {/* Loan Approval Panel */}
                <div className="bm-section">
                    <h3 className="bm-section-title">📋 Loan Approval Panel</h3>
                    {pendingLoans.length === 0 ? (
                        <p style={{ color: '#90CAF9', textAlign: 'center', padding: '1rem' }}>
                            ✅ No pending loan applications at this time.
                        </p>
                    ) : (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Client / Group</th>
                                    <th>Amount (USD)</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingLoans.map(loan => (
                                    <tr key={loan.id}>
                                        <td>{loan.name || loan.groupName}</td>
                                        <td>${Number(loan.loanAmountAgreed || 0).toLocaleString()}</td>
                                        <td>
                                            <span style={{
                                                background: 'rgba(255,193,7,0.15)',
                                                color: '#FFD54F',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem',
                                                fontWeight: 600
                                            }}>
                                                {loan.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button onClick={() => handleApproveLoan(loan.id)} className="btn-success">Approve</button>
                                            <button onClick={() => handleRejectLoan(loan.id)} className="btn-danger">Reject</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Groups Overview */}
                <div className="bm-section">
                    <h3 className="bm-section-title">🏘️ Groups Overview</h3>
                    {groups.length === 0 ? (
                        <p style={{ color: '#90CAF9', textAlign: 'center', padding: '1rem' }}>
                            No groups registered in this branch yet.
                        </p>
                    ) : (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Group Name</th>
                                    <th>Loan Officer</th>
                                </tr>
                            </thead>
                            <tbody>
                                {groups.map((group, i) => (
                                    <tr key={group.id}>
                                        <td>{i + 1}</td>
                                        <td>{group.groupName}</td>
                                        <td>{group.createdBy?.name || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Loan Officers Activity */}
                <div className="bm-section">
                    <h3 className="bm-section-title">👤 Loan Officers in Branch</h3>
                    {loanOfficers.length === 0 ? (
                        <p style={{ color: '#90CAF9', textAlign: 'center', padding: '1rem' }}>
                            No loan officers assigned to this branch.
                        </p>
                    ) : (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Officer Name</th>
                                    <th>Email</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loanOfficers.map(officer => (
                                    <tr key={officer.id}>
                                        <td>{officer.name}</td>
                                        <td>{officer.email}</td>
                                        <td>
                                            <span style={{
                                                background: officer.status === 'approved' ? 'rgba(76,175,80,0.15)' : 'rgba(255,193,7,0.15)',
                                                color: officer.status === 'approved' ? '#A5D6A7' : '#FFD54F',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem',
                                                fontWeight: 600
                                            }}>
                                                {officer.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Arrears / Outstanding Balances */}
                <div className="bm-section">
                    <h3 className="bm-section-title">📉 Arrears / Outstanding Balances</h3>
                    {arrears.length === 0 ? (
                        <p style={{ color: '#90CAF9', textAlign: 'center', padding: '1rem' }}>
                            ✅ No outstanding balances in this branch.
                        </p>
                    ) : (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Client / Group</th>
                                    <th>Total Expected</th>
                                    <th>Amount Paid</th>
                                    <th>Remaining Balance</th>
                                    <th>Loan Officer</th>
                                </tr>
                            </thead>
                            <tbody>
                                {arrears.map((loan, idx) => (
                                    <tr key={`${loan.id}-${loan.type}-${idx}`}>
                                        <td>{loan.name} {loan.type === 'group' ? '(Group)' : '(Individual)'}</td>
                                        <td>${Number(loan.totalAmount).toLocaleString()}</td>
                                        <td>${Number(loan.amountPaid).toLocaleString()}</td>
                                        <td style={{ color: '#FF7043', fontWeight: 'bold' }}>${Number(loan.balance).toLocaleString()}</td>
                                        <td>{loan.officerName}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BranchManagerDashboard;
