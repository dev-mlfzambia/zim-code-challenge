import React, { useState, useEffect, useContext } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ALL_TABS = [
  { id: "dashboard", label: "📈 Dashboard", to: "/dashboard", roles: ['loan_officer'] },
  { id: "clients", label: "👥 Clients", to: "/clients", roles: ['loan_officer', 'branch_manager', 'admin'] },
  { id: "groups", label: "🏘 Groups", to: "/groups", roles: ['loan_officer', 'branch_manager', 'admin'] },
  { id: "register-client", label: "➕ Register", to: "/register-client", roles: ['loan_officer', 'admin'] },
  { id: "assessment", label: "📋 Assessment", to: "/assessment", roles: ['loan_officer', 'admin'] },
  { id: "valuation", label: "💼 Valuation", to: "/valuation", roles: ['loan_officer', 'admin'] },
  { id: "field-visit", label: "📍 Field Visit", to: "/field-visit", roles: ['loan_officer', 'branch_manager', 'admin'] },
  { id: "sync-queue", label: "🔄 Sync Queue", to: "/sync-queue", roles: ['loan_officer', 'branch_manager', 'admin'] },
  { id: "loan-check", label: "🔍 Loan Check", to: "/loan-check", roles: ['loan_officer', 'branch_manager', 'admin'] },
  { id: "group-reg", label: "🏘 Group Reg", to: "/group-reg", roles: ['loan_officer', 'admin'] },
  { id: "loan-app", label: "📝 Loan App", to: "/loan-app", roles: ['loan_officer', 'admin'] },
  { id: "group-loan", label: "👥 Group Loan", to: "/group-loan", roles: ['loan_officer', 'branch_manager', 'admin'] },
  { id: "admin", label: "👑 Admin", to: "/admin", roles: ['admin'] },
  { id: "branch-dashboard", label: "📈 Branch Dashboard", to: "/branch-dashboard", roles: ['branch_manager'] },
];

const Layout = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { user, logout } = useContext(AuthContext);
  const [tabs, setTabs] = useState([]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    if (user) {
        const userTabs = ALL_TABS.filter(tab => tab.roles.includes(user.role));
        setTabs(userTabs);
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [user]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-brand">
          <span className="brand-icon">🏦</span>
          <div>
            <h1>MicroLoan Foundation</h1>
            <p className="brand-tagline">Digital Field Officer System</p>
          </div>
        </div>
        {user && (
          <div className="header-user">
            <span>{user.email}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        )}
      </header>

      {!isOnline && (
        <div className="offline-banner">
          ⚠️ You are currently offline. Forms will be stored securely and synced when connectivity is restored.
        </div>
      )}

      <nav className="tab-nav">
        {tabs.map((tab) => (
          <NavLink
            key={tab.id}
            to={tab.to}
            className={({ isActive }) => `tab-btn ${isActive ? "active" : ""}`}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <main className="app-main">
        <Outlet />
      </main>

      <footer className="app-footer">
        <p>MicroLoan Foundation © {new Date().getFullYear()} — Powered by NestJS + React</p>
      </footer>
    </div>
  );
};

export default Layout;
