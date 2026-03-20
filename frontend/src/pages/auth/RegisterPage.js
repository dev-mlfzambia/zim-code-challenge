import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getBranches } from '../../api/api';
import './AuthPage.css';

const ROLE_DESCRIPTIONS = {
    loan_officer: '📋 Loan Officer — Manage clients, groups, and submit loan forms',
    branch_manager: '🏢 Branch Manager — Oversee branch operations and approve loans',
};

const RegisterPage = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('loan_officer');
    const [branchId, setBranchId] = useState('');
    const [branches, setBranches] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const { register, login } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchBranches = async () => {
            try {
                const { data } = await getBranches();
                setBranches(data);
                if (data.length > 0) setBranchId(data[0].id);
            } catch (err) {
                console.warn('Could not load branches:', err.message);
            }
        };
        fetchBranches();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            await register({ name, email, password, role, branch_id: branchId || null });
            setSuccess('✅ Registration successful! Logging you in...');
            await login({ email, password });
            setTimeout(() => navigate('/'), 1200);
        } catch (err) {
            const msg = err?.response?.data?.message || 'Registration failed. Please try again.';
            setError(Array.isArray(msg) ? msg.join(', ') : msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container" style={{ maxWidth: 480 }}>
                <div className="auth-header">
                    <span className="brand-icon">🏦</span>
                    <h1>Create Account</h1>
                </div>
                <form onSubmit={handleSubmit} className="auth-form">
                    {error && <p className="error-message">{error}</p>}
                    {success && <p className="success-message">{success}</p>}
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. John Doe" required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="role">Your Role</label>
                        <select id="role" value={role} onChange={e => setRole(e.target.value)}>
                            <option value="loan_officer">Loan Officer</option>
                            <option value="branch_manager">Branch Manager</option>
                        </select>
                        <p style={{ margin: '0.4rem 0 0', fontSize: '0.8rem', color: '#90CAF9' }}>
                            {ROLE_DESCRIPTIONS[role]}
                        </p>
                    </div>
                    <div className="form-group">
                        <label htmlFor="branch">Assigned Branch</label>
                        <select id="branch" value={branchId} onChange={e => setBranchId(e.target.value)}>
                            {branches.length === 0 && <option value="">No branches available</option>}
                            {branches.map(branch => (
                                <option key={branch.id} value={branch.id}>{branch.name}</option>
                            ))}
                        </select>
                    </div>
                    <button type="submit" className="auth-button" disabled={loading}>
                        {loading ? '⏳ Creating account...' : '🚀 Register & Sign In'}
                    </button>
                </form>
                <div className="auth-footer">
                    <p>Already have an account? <Link to="/login">Login here</Link></p>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
