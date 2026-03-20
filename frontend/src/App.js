import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import PrivateRoute from './components/routing/PrivateRoute';

// Auth
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Dashboards
import AdminDashboard from './pages/dashboards/AdminDashboard';
import BranchManagerDashboard from './pages/dashboards/BranchManagerDashboard';
import LoanOfficerDashboard from './pages/dashboards/LoanOfficerDashboard';

// Clients
import Clients from './pages/clients/Clients';
import RegisterClient from './pages/clients/RegisterClient';
import Assessment from './pages/clients/Assessment';
import BusinessValuation from './pages/clients/BusinessValuation';

// Groups
import Groups from './pages/groups/Groups';
import GroupRegistration from './pages/groups/GroupRegistration';

// Loans
import IndividualLoanApplication from './pages/loans/IndividualLoanApplication';
import GroupLoanApplication from './pages/loans/GroupLoanApplication';
import GroupLoanApplicationDetail from './pages/loans/GroupLoanApplicationDetail';
import LoanUtilisationCheck from './pages/loans/LoanUtilisationCheck';
import RecordPayment from './pages/loans/RecordPayment';

// Field
import FieldVisitReport from './pages/field/FieldVisitReport';
import SyncQueue from './pages/field/SyncQueue';

import { AuthContext } from './context/AuthContext';
import "./App.css";

const Home = () => {
    const { user } = useContext(AuthContext);

    if (user.role === 'admin') {
        return <Navigate to="/admin" />;
    }
    if (user.role === 'branch_manager') {
        return <Navigate to="/branch-dashboard" />;
    }
    if (user.role === 'loan_officer') {
        return <Navigate to="/dashboard" />;
    }
    return <Navigate to="/login" />;
}

const App = () => {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<PrivateRoute />}>
                <Route path="/" element={<Layout />}>
                    <Route index element={<Home />} />
                    <Route path="dashboard" element={<LoanOfficerDashboard />} />
                    <Route path="clients" element={<Clients />} />
                    <Route path="groups" element={<Groups />} />
                    <Route path="register-client" element={<RegisterClient />} />
                    <Route path="assessment" element={<Assessment />} />
                    <Route path="valuation" element={<BusinessValuation />} />
                    <Route path="field-visit" element={<FieldVisitReport />} />
                    <Route path="sync-queue" element={<SyncQueue />} />
                    <Route path="loan-check" element={<LoanUtilisationCheck />} />
                    <Route path="group-reg" element={<GroupRegistration />} />
                    <Route path="loan-app" element={<IndividualLoanApplication />} />
                    <Route path="group-loan" element={<GroupLoanApplication />} />
                    <Route path="group-loan/:id" element={<GroupLoanApplicationDetail />} />
                    <Route path="record-payment" element={<RecordPayment />} />
                    <Route path="admin" element={<AdminDashboard />} />
                    <Route path="branch-dashboard" element={<BranchManagerDashboard />} />
                </Route>
            </Route>
        </Routes>
    );
};

export default App;
