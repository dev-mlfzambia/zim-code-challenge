import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import '../dashboards/Dashboard.css';

const LoanOfficerDashboard = () => {
    const { user } = useContext(AuthContext);

    const formCards = [
        {
            title: "Register Client",
            icon: "👤",
            to: "/register-client",
            desc: "Enrol a new client into the system",
            color: "#2196F3",
        },
        {
            title: "Group Registration",
            icon: "🏘️",
            to: "/group-reg",
            desc: "Register a new lending group",
            color: "#9C27B0",
        },
        {
            title: "Individual Loan App",
            icon: "📝",
            to: "/loan-app",
            desc: "Submit an individual loan application",
            color: "#00BCD4",
        },
        {
            title: "Group Loan App",
            icon: "👥",
            to: "/group-loan",
            desc: "Submit a group loan application",
            color: "#4CAF50",
        },
        {
            title: "LUCS Check",
            icon: "🔍",
            to: "/loan-check",
            desc: "Loan Utilisation & Compliance check",
            color: "#FF9800",
        },
        {
            title: "Business Valuation",
            icon: "💼",
            to: "/valuation",
            desc: "Conduct a client business valuation",
            color: "#F44336",
        },
        {
            title: "Assessment",
            icon: "📋",
            to: "/assessment",
            desc: "Evaluate client loan assessment",
            color: "#607D8B",
        },
        {
            title: "Field Visit Report",
            icon: "📍",
            to: "/field-visit",
            desc: "Log a branch field visit report",
            color: "#795548",
        },
        {
            title: "Record Payment",
            icon: "💵",
            to: "/record-payment",
            desc: "Record a loan payment",
            color: "#4CAF50",
        },
        {
            title: "My Groups",
            icon: "🏣",
            to: "/groups",
            desc: "View and manage your lending groups",
            color: "#3F51B5",
        },
        {
            title: "My Clients",
            icon: "🤝",
            to: "/clients",
            desc: "View and manage your clients",
            color: "#009688",
        },
        {
            title: "Sync Queue",
            icon: "🔄",
            to: "/sync-queue",
            desc: "Review and sync queued offline data",
            color: "#FF5722",
        },
    ];

    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

    return (
        <div className="lo-page">
            <div className="lo-hero">
                <div className="lo-hero-content">
                    <div className="lo-greeting">{greeting} 👋</div>
                    <h1 className="lo-name">{user?.name || user?.email}</h1>
                    <p className="lo-role">Loan Officer · MicroLoan Foundation</p>
                    <div className="lo-stats-row">
                        <div className="lo-stat">
                            <span className="lo-stat-icon">📋</span>
                            <span className="lo-stat-label">Forms Available</span>
                            <span className="lo-stat-value">{formCards.length}</span>
                        </div>
                        <div className="lo-stat">
                            <span className="lo-stat-icon">🌐</span>
                            <span className="lo-stat-label">Status</span>
                            <span className="lo-stat-value lo-online">Online</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="lo-section">
                <h2 className="lo-section-title">Quick Actions</h2>
                <p className="lo-section-sub">Access all forms and tools from your workspace</p>
                <div className="lo-grid">
                    {formCards.map((card, idx) => (
                        <Link to={card.to} key={idx} className="lo-card" style={{ '--card-color': card.color }}>
                            <div className="lo-card-icon" style={{ background: card.color + '22', color: card.color }}>
                                {card.icon}
                            </div>
                            <div className="lo-card-body">
                                <h3 className="lo-card-title">{card.title}</h3>
                                <p className="lo-card-desc">{card.desc}</p>
                            </div>
                            <div className="lo-card-arrow">›</div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default LoanOfficerDashboard;
