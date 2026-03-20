import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getArrears, recordPayment, uploadBulkPayments, getGroups } from '../../api/api';
import '../dashboards/Dashboard.css';

const RecordPayment = () => {
    const { user } = useContext(AuthContext);
    const [loans, setLoans] = useState([]);
    const [groups, setGroups] = useState([]);

    const [activeTab, setActiveTab] = useState('single');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [bulkResults, setBulkResults] = useState(null);

    // Single payment
    const [selectedLoan, setSelectedLoan] = useState('');
    const [amount, setAmount] = useState('');

    // Bulk upload
    const [file, setFile] = useState(null);
    const [selectedGroup, setSelectedGroup] = useState('');

    const fetchLoans = useCallback(async () => {
        if (!user?.branch_id) return;
        try {
            const res = await getArrears(user.branch_id);
            setLoans(res.data);
        } catch {
            // ignore — loans list is optional context
        }
    }, [user]);

    const fetchGroups = useCallback(async () => {
        try {
            const res = await getGroups();
            setGroups(res.data || []);
        } catch {
            // ignore
        }
    }, []);

    useEffect(() => {
        fetchLoans();
        fetchGroups();
    }, [fetchLoans, fetchGroups]);

    const switchTab = (tab) => {
        setActiveTab(tab);
        setMessage('');
        setBulkResults(null);
    };

    const handleSingleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setBulkResults(null);
        setLoading(true);

        const loan = loans.find(l => l.id.toString() + l.type === selectedLoan);
        if (!loan) {
            setMessage('Please select a valid loan.');
            setLoading(false);
            return;
        }

        try {
            await recordPayment({ loanType: loan.type, loanId: loan.id, amount: parseFloat(amount) });
            setMessage('Payment recorded successfully! 🎉');
            setAmount('');
            setSelectedLoan('');
            fetchLoans();
        } catch (err) {
            setMessage(err.response?.data?.message || 'Failed to record payment.');
        } finally {
            setLoading(false);
        }
    };

    const handleBulkSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setBulkResults(null);
        if (!file) {
            setMessage('Please select an Excel or CSV file.');
            return;
        }
        setLoading(true);

        const formData = new FormData();
        formData.append('file', file);
        if (selectedGroup) formData.append('groupId', selectedGroup);

        try {
            const res = await uploadBulkPayments(formData);
            setMessage('Bulk upload processed successfully!');
            setBulkResults(res.data);
            setFile(null);
            setSelectedGroup('');
            fetchLoans();
        } catch (err) {
            setMessage(err.response?.data?.message || 'Failed to process bulk upload.');
        } finally {
            setLoading(false);
        }
    };

    const activeGroupMembers = selectedGroup
        ? (() => {
            const group = groups.find(g => g.id.toString() === selectedGroup);
            if (!group?.membersJson) return [];
            try { return JSON.parse(group.membersJson).filter(m => m.name?.trim()); }
            catch { return []; }
        })()
        : [];

    const msgStyle = {
        padding: '1rem',
        marginBottom: '1rem',
        borderRadius: '8px',
        background: message.includes('success') ? '#E8F5E9' : '#FFEBEE',
        color: message.includes('success') ? '#2E7D32' : '#C62828',
    };

    return (
        <div className="lo-page">
            <div className="lo-hero" style={{ background: 'linear-gradient(135deg, #4CAF50, #2E7D32)' }}>
                <h1>Record Payment 💵</h1>
                <p>Register payments manually or via bulk upload.</p>
            </div>

            <div className="lo-section">
                <div style={{ maxWidth: '620px', margin: '0 auto 1.5rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button
                        className={`btn-${activeTab === 'single' ? 'primary' : 'outline'}`}
                        onClick={() => switchTab('single')}>
                        Single Payment
                    </button>
                    <button
                        className={`btn-${activeTab === 'bulk' ? 'primary' : 'outline'}`}
                        onClick={() => switchTab('bulk')}>
                        Bulk Upload (Excel/CSV)
                    </button>
                </div>

                <div className="paper-form" style={{ maxWidth: '620px', margin: '0 auto' }}>
                    {message && <div style={msgStyle}>{message}</div>}

                    {bulkResults && (
                        <div style={{ padding: '1rem', marginBottom: '1rem', background: '#F1F8E9', color: '#33691E', borderRadius: '8px', fontSize: '0.9rem' }}>
                            <p><strong>Total Rows:</strong> {bulkResults.totalRows}</p>
                            <p><strong>Successful:</strong> {bulkResults.successful}</p>
                            <p><strong>Failed:</strong> {bulkResults.failed?.length || 0}</p>
                            {bulkResults.failed?.length > 0 && (
                                <ul style={{ marginTop: '0.5rem', paddingLeft: '20px', color: '#D32F2F', fontSize: '0.8rem' }}>
                                    {bulkResults.failed.map((f, i) => <li key={i}>{f}</li>)}
                                </ul>
                            )}
                        </div>
                    )}

                    {activeTab === 'single' ? (
                        <form onSubmit={handleSingleSubmit}>
                            <div className="form-group">
                                <label>Select Loan / Client</label>
                                <select value={selectedLoan} onChange={e => setSelectedLoan(e.target.value)} required>
                                    <option value="">-- Choose an active loan --</option>
                                    {loans.map(loan => (
                                        <option key={loan.id.toString() + loan.type} value={loan.id.toString() + loan.type}>
                                            {loan.name} ({loan.type === 'group' ? 'Group' : 'Individual'}) — Balance: ${loan.balance.toLocaleString()}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Payment Amount (USD)</label>
                                <input type="number" step="0.01" min="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 50.00" required />
                            </div>
                            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '1rem' }}>
                                {loading ? 'Processing...' : 'Record Payment'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleBulkSubmit}>
                            <p style={{ fontSize: '0.9rem', color: '#888', marginBottom: '1.2rem' }}>
                                Upload an Excel or CSV file with <strong>Client/Group Name</strong> and <strong>Amount</strong> columns.
                            </p>

                            {/* Group selector */}
                            <div className="form-group">
                                <label>Filter by Group <span style={{ fontWeight: 400, color: '#aaa' }}>(optional)</span></label>
                                <select value={selectedGroup} onChange={e => setSelectedGroup(e.target.value)}>
                                    <option value="">-- All groups / unfiltered --</option>
                                    {groups.map(g => (
                                        <option key={g.id} value={g.id.toString()}>
                                            {g.groupName} {g.groupLocation ? `— ${g.groupLocation}` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Show members of selected group as reference */}
                            {activeGroupMembers.length > 0 && (
                                <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '1rem', marginBottom: '1.2rem' }}>
                                    <p style={{ fontSize: '0.8rem', color: '#90CAF9', marginBottom: '0.6rem', fontWeight: 600 }}>
                                        👥 {groups.find(g => g.id.toString() === selectedGroup)?.groupName} — {activeGroupMembers.length} member{activeGroupMembers.length !== 1 ? 's' : ''}
                                    </p>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                                        {activeGroupMembers.map((m, i) => (
                                            <span key={i} style={{ fontSize: '0.78rem', background: 'rgba(33,150,243,0.15)', color: '#90CAF9', borderRadius: '20px', padding: '0.25rem 0.7rem', border: '1px solid rgba(33,150,243,0.25)' }}>
                                                {m.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="form-group">
                                <label>Upload File (.xlsx, .xls, .csv)</label>
                                <input
                                    type="file"
                                    accept=".xlsx,.xls,.csv"
                                    onChange={e => setFile(e.target.files[0])}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn-primary" disabled={loading || !file} style={{ width: '100%', marginTop: '1rem' }}>
                                {loading ? 'Uploading...' : 'Process Bulk Payments'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RecordPayment;
