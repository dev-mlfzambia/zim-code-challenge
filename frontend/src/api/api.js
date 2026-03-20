import axios from "axios";
import localforage from "localforage";

const API = axios.create({
    baseURL: "http://localhost:3001",
});

// Add a request interceptor
API.interceptors.request.use(async (config) => {
    const token = await localforage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Add a response interceptor to handle expired/invalid tokens
API.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid — clear it and redirect to login
            await localforage.removeItem('token');
            if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);


// --- Auth -------------------------------------------------
export const login = (credentials) => API.post('/auth/login', credentials);
export const register = (userInfo) => API.post('/auth/register', userInfo);

// --- Admin ------------------------------------------------
export const getUsers = () => API.get('/users');
export const approveUser = (userId) => API.patch(`/users/${userId}/approve`);
export const rejectUser = (userId) => API.patch(`/users/${userId}/reject`);
export const deleteUser = (userId) => API.delete(`/users/${userId}`);
export const updateUser = (userId, data) => API.patch(`/users/${userId}`, data);
export const resetUserPassword = (userId, newPassword) => API.post(`/users/${userId}/reset-password`, { newPassword });
export const createBranch = (branchData) => API.post('/branches', branchData);


// --- Branches ---------------------------------------------
export const getBranches = () => API.get('/branches');

// --- Dashboard --------------------------------------------
export const getBranchStats = (branchId) => API.get(`/dashboard/branch-stats`, { params: { branchId } });
export const getBranchGroups = (branchId) => API.get(`/dashboard/branch-groups`, { params: { branchId } });
export const getBranchLoanOfficers = (branchId) => API.get(`/dashboard/branch-loan-officers`, { params: { branchId } });
export const getBranchPendingLoans = (branchId) => API.get(`/dashboard/branch-pending-loans`, { params: { branchId } });
export const approveLoan = (loanId) => API.patch(`/loan-applications/${loanId}/approve`);
export const rejectLoan = (loanId) => API.patch(`/loan-applications/${loanId}/reject`);

// --- Payments & Arrears -----------------------------------
export const recordPayment = (data) => API.post('/payments', data);
export const uploadBulkPayments = (formData) => API.post('/payments/bulk-upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const getArrears = (branchId) => API.get(`/payments/arrears/${branchId}`);



// ── Clients ──────────────────────────────────────────────
export const createClient = (data) => API.post("/clients", data);
export const getClients = () => API.get("/clients");
export const getGroups = () => API.get("/group-registrations");
export const getGroupLoanApplications = () => API.get("/group-loan-applications");
export const getGroupLoanApplication = (id) => API.get(`/group-loan-applications/${id}`);
export const triggerEcocash = (data) => API.post("/ecocash/ussd-push", data);

// ── Assessments ──────────────────────────────────────────
export const createAssessment = (data) => API.post("/assessments", data);
export const getAssessmentsByClient = (clientId) => API.get(`/assessments/client/${clientId}`);

// ── Business Valuations ───────────────────────────────────
export const createValuation = (data) => API.post("/valuations", data);
export const getValuations = () => API.get("/valuations");
export const getValuationsByClient = (clientId) => API.get(`/valuations/client/${clientId}`);

// ── Field Reports ─────────────────────────────────────────
export const createFieldReport = (data) => API.post("/field-reports", data);
export const getFieldReports = () => API.get("/field-reports");
export const getFieldReportsByClient = (clientId) => API.get(`/field-reports/client/${clientId}`);

// ── Sync Queue ────────────────────────────────────────────
export const getSyncQueue = () => API.get("/sync-queue");
export const enqueueSync = (type, payload) => API.post("/sync-queue", { type, payload });

// ── Offline Storage (localforage) ─────────────────────────
// Store an item offline (when no internet access)
export const saveOffline = async (key, data) => {
    const existing = await localforage.getItem(key) || [];
    existing.push({ ...data, _savedOfflineAt: new Date().toISOString() });
    await localforage.setItem(key, existing);
};

export const getOfflineItems = (key) => localforage.getItem(key);

export const clearOfflineItems = (key) => localforage.removeItem(key);

// Flush offline stored items to the server
export const flushOfflineData = async (key, apiFn) => {
    const items = await localforage.getItem(key) || [];
    const results = [];
    for (const item of items) {
        try {
            const res = await apiFn(item);
            results.push({ success: true, data: res.data });
        } catch (e) {
            results.push({ success: false, error: e.message });
        }
    }
    await localforage.removeItem(key);
    return results;
};

export default API;
