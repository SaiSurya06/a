const API_BASE_URL = 'http://localhost:3001/api';

export class ApiService {
  private baseUrl: string;

  constructor(baseUrl = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async createSession(): Promise<string> {
    const response = await fetch(`${this.baseUrl}/chat/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to create session');
    }
    
    const data = await response.json();
    return data.sessionId;
  }

  async sendMessage(sessionId: string, message: string): Promise<Response> {
    return fetch(`${this.baseUrl}/chat/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sessionId, message }),
    });
  }

  async getSessionHistory(sessionId: string) {
    const response = await fetch(`${this.baseUrl}/chat/session/${sessionId}/history`);
    
    if (!response.ok) {
      throw new Error('Failed to get session history');
    }
    
    return response.json();
  }

  async clearSession(sessionId: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/chat/session/${sessionId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Failed to clear session');
    }
  }
}

export const apiService = new ApiService();