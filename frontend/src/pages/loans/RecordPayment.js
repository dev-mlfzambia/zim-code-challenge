import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getArrears, recordPayment, uploadBulkPayments } from '../../api/api';
import '../dashboards/Dashboard.css';

const RecordPayment = () => {
    const { user } = useContext(AuthContext);
    const [loans, setLoans] = useState([]);
    
    // UI State
    const [activeTab, setActiveTab] = useState('single');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [bulkResults, setBulkResults] = useState(null);

    // Single Payment State
    const [selectedLoan, setSelectedLoan] = useState('');
    const [amount, setAmount] = useState('');

    // Bulk Payment State
    const [file, setFile] = useState(null);

    const fetchLoans = React.useCallback(async () => {
        if (!user?.branch_id) return;
        try {
            const res = await getArrears(user.branch_id);
            setLoans(res.data);
        } catch (err) {
            console.error("Failed to fetch loans", err);
        }
    }, [user]);

    useEffect(() => {
        fetchLoans();
    }, [fetchLoans]);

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
            await recordPayment({
                loanType: loan.type,
                loanId: loan.id,
                amount: parseFloat(amount)
            });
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
            setMessage('Please select a valid Excel or CSV file.');
            return;
        }
        setLoading(true);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await uploadBulkPayments(formData);
            setMessage(`Bulk upload processed successfully!`);
            setBulkResults(res.data);
            setFile(null);
            fetchLoans();
        } catch (err) {
            setMessage(err.response?.data?.message || 'Failed to process bulk upload.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="lo-page">
            <div className="lo-hero" style={{ background: 'linear-gradient(135deg, #4CAF50, #2E7D32)' }}>
                <h1>Record Payment 💵</h1>
                <p>Register payments manually or via bulk upload.</p>
            </div>

            <div className="lo-section">
                <div style={{ maxWidth: '600px', margin: '0 auto 1rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button 
                        className={`btn-${activeTab === 'single' ? 'primary' : 'outline'}`} 
                        onClick={() => { setActiveTab('single'); setMessage(''); setBulkResults(null); }}>
                        Single Payment
                    </button>
                    <button 
                        className={`btn-${activeTab === 'bulk' ? 'primary' : 'outline'}`} 
                        onClick={() => { setActiveTab('bulk'); setMessage(''); setBulkResults(null); }}>
                        Bulk Upload (Excel/CSV)
                    </button>
                </div>

                <div className="paper-form" style={{ maxWidth: '600px', margin: '0 auto' }}>
                    {message && (
                        <div style={{ padding: '1rem', marginBottom: '1rem', background: message.includes('success') ? '#E8F5E9' : '#FFEBEE', color: message.includes('success') ? '#2E7D32' : '#C62828', borderRadius: '8px' }}>
                            {message}
                        </div>
                    )}
                    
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
                                <select value={selectedLoan} onChange={(e) => setSelectedLoan(e.target.value)} required>
                                    <option value="">-- Choose an active loan --</option>
                                    {loans.map(loan => (
                                        <option key={loan.id.toString() + loan.type} value={loan.id.toString() + loan.type}>
                                            {loan.name} ({loan.type === 'group' ? 'Group' : 'Individual'}) - Balance: ${loan.balance.toLocaleString()}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Payment Amount (USD)</label>
                                <input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 50.00" required />
                            </div>
                            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '1rem' }}>
                                {loading ? 'Processing...' : 'Record Payment'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleBulkSubmit}>
                            <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1rem' }}>
                                Upload an Excel (.xlsx/.xls) or CSV file. The system will look for columns indicating the <strong>Client/Group Name</strong> and <strong>Amount</strong>.
                            </p>
                            <div className="form-group">
                                <label>Upload File</label>
                                <input 
                                    type="file" 
                                    accept=".xlsx, .xls, .csv" 
                                    onChange={(e) => setFile(e.target.files[0])} 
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
