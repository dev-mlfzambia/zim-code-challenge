import API from "./api";

export const createAssessment = (data) => API.post("/assessments", data);
export const getAssessmentsByClient = (clientId) => API.get(`/assessments/client/${clientId}`);
