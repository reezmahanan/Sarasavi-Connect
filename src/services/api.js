// Centralized API client for Sarasavi Connect

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

class ApiService {
  getToken() {
    return localStorage.getItem('sarasavi_token');
  }

  setToken(token) {
    if (token) {
      localStorage.setItem('sarasavi_token', token);
    } else {
      localStorage.removeItem('sarasavi_token');
    }
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();

    const headers = {
      ...(options.headers || {})
    };

    // Attach Bearer token if available
    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Set JSON content-type if body is object and not FormData
    if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      // Handle 401 Unauthorized
      if (response.status === 401 && !endpoint.includes('/auth/login')) {
        this.setToken(null);
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }

      // Check if response is file / blob
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/pdf') || contentType.includes('octet-stream')) {
        if (!response.ok) {
          throw new Error(`Download failed with status ${response.status}`);
        }
        return await response.blob();
      }

      // JSON or text
      let data = null;
      const text = await response.text();
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
      }

      if (!response.ok) {
        const errorMsg = (data && data.message) ? data.message : `Request failed (${response.status})`;
        const error = new Error(errorMsg);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      console.error(`API Error on [${options.method || 'GET'}] ${endpoint}:`, err);
      throw err;
    }
  }

  // --- Auth API ---
  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    if (res.token) {
      this.setToken(res.token);
    }
    return res;
  }

  async register(data) {
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: data
    });
    if (res.token) {
      this.setToken(res.token);
    }
    return res;
  }

  async getCurrentUser() {
    return await this.request('/auth/me');
  }

  logout() {
    this.setToken(null);
  }

  // --- Student Profiles ---
  async getMyProfile() {
    return await this.request('/students/me');
  }

  async updateMyProfile(data) {
    return await this.request('/students/me', {
      method: 'PUT',
      body: data
    });
  }

  async getProfileById(id) {
    return await this.request(`/students/${id}`);
  }

  async searchStudents(params = {}) {
    const q = new URLSearchParams(params).toString();
    return await this.request(`/students?${q}`);
  }

  // --- Companies ---
  async getCompanies(params = {}) {
    const q = new URLSearchParams(params).toString();
    return await this.request(`/companies?${q}`);
  }

  async getCompanyById(id) {
    return await this.request(`/companies/${id}`);
  }

  async createCompany(data) {
    return await this.request('/companies', {
      method: 'POST',
      body: data
    });
  }

  async updateCompanyRecognition(id, status, notes) {
    return await this.request(`/companies/${id}/recognition`, {
      method: 'PATCH',
      body: { status, notes }
    });
  }

  // --- Internships ---
  async getInternships(params = {}) {
    const q = new URLSearchParams(params).toString();
    return await this.request(`/internships?${q}`);
  }

  async getInternshipById(id) {
    return await this.request(`/internships/${id}`);
  }

  async createInternship(data) {
    return await this.request('/internships', {
      method: 'POST',
      body: data
    });
  }

  async updateInternshipStatus(id, status) {
    return await this.request(`/internships/${id}/status`, {
      method: 'PATCH',
      body: { status }
    });
  }

  // --- Applications ---
  async applyForInternship(data) {
    return await this.request('/applications', {
      method: 'POST',
      body: data
    });
  }

  async getApplications(params = {}) {
    const q = new URLSearchParams(params).toString();
    return await this.request(`/applications?${q}`);
  }

  async getApplicationHistory(id) {
    return await this.request(`/applications/${id}/history`);
  }

  async updateApplicationDecision(id, newStatus, decisionNotes) {
    return await this.request(`/applications/${id}/decision`, {
      method: 'PATCH',
      body: { newStatus, decisionNotes }
    });
  }

  async acceptOffer(id) {
    return await this.request(`/applications/${id}/accept`, {
      method: 'POST'
    });
  }

  async withdrawApplication(id, reason) {
    return await this.request(`/applications/${id}/withdraw`, {
      method: 'POST',
      body: { reason }
    });
  }

  // --- Placements ---
  async getPlacements(params = {}) {
    const q = new URLSearchParams(params).toString();
    return await this.request(`/placements?${q}`);
  }

  async getPlacementById(id) {
    return await this.request(`/placements/${id}`);
  }

  async getMyActivePlacement() {
    return await this.request('/placements/my-active');
  }

  async approvePlacement(id, data) {
    return await this.request(`/placements/${id}/approval`, {
      method: 'PATCH',
      body: data
    });
  }

  async completePlacement(id) {
    return await this.request(`/placements/${id}/complete`, {
      method: 'POST'
    });
  }

  async downloadSummaryPdf(id) {
    return await this.request(`/placements/${id}/summary-pdf`);
  }

  // --- Training Diaries ---
  async getDiariesForPlacement(placementId) {
    return await this.request(`/diaries/placement/${placementId}`);
  }

  async saveDiary(placementId, data) {
    return await this.request(`/diaries/placement/${placementId}`, {
      method: 'POST',
      body: data
    });
  }

  async reviewDiary(diaryId, approved, comments) {
    return await this.request(`/diaries/${diaryId}/review`, {
      method: 'PATCH',
      body: { approved, comments }
    });
  }

  async filterDiaries(params = {}) {
    const q = new URLSearchParams(params).toString();
    return await this.request(`/diaries?${q}`);
  }

  // --- Evaluations ---
  async submitEvaluation(placementId, data) {
    return await this.request(`/evaluations/placement/${placementId}`, {
      method: 'POST',
      body: data
    });
  }

  async getEvaluation(placementId) {
    return await this.request(`/evaluations/placement/${placementId}`);
  }

  // --- Document Upload ---
  async uploadDocument(file, type = 'CV') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    return await this.request('/documents/upload', {
      method: 'POST',
      body: formData
    });
  }

  getDownloadDocumentUrl(id) {
    return `${API_BASE_URL}/documents/${id}/download`;
  }

  // --- AI Career Assistant ---
  async previewRedactedCv(cvDocumentId) {
    return await this.request('/ai/preview-redacted-cv', {
      method: 'POST',
      body: { cvDocumentId }
    });
  }

  async analyzeCvMatch(internshipId, cvDocumentId, studentConsentGiven) {
    return await this.request('/ai/cv-match', {
      method: 'POST',
      body: { internshipId, cvDocumentId, studentConsentGiven }
    });
  }

  async draftWeeklyDiary(placementId, weekNumber, rawNotes) {
    return await this.request('/ai/diary-draft', {
      method: 'POST',
      body: { placementId, weekNumber, rawNotes }
    });
  }

  async getAiHistory() {
    return await this.request('/ai/history');
  }

  async deleteAiAnalysis(id) {
    return await this.request(`/ai/history/${id}`, {
      method: 'DELETE'
    });
  }

  async clearAllAiAnalyses() {
    return await this.request('/ai/history', {
      method: 'DELETE'
    });
  }

  // --- Notifications ---
  async getNotifications(page = 0, size = 20) {
    return await this.request(`/notifications?page=${page}&size=${size}`);
  }

  async getUnreadNotificationCount() {
    return await this.request('/notifications/unread-count');
  }

  async markNotificationRead(id) {
    return await this.request(`/notifications/${id}/read`, {
      method: 'PATCH'
    });
  }

  async markAllNotificationsRead() {
    return await this.request('/notifications/mark-all-read', {
      method: 'POST'
    });
  }

  // --- Reports & Stats ---
  async getDashboardStats() {
    return await this.request('/reports/dashboard-stats');
  }

  // --- Admin ---
  async listUsers(role) {
    const q = role ? `?role=${role}` : '';
    return await this.request(`/admin/users${q}`);
  }

  async inviteUser(data) {
    return await this.request('/admin/users/invite', {
      method: 'POST',
      body: data
    });
  }

  async getAuditLogs(page = 0, size = 20) {
    return await this.request(`/admin/audit-logs?page=${page}&size=${size}`);
  }
}

export const api = new ApiService();
