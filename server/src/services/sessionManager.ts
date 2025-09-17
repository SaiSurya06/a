import { ChatSession, Message } from '../types';
import { v4 as uuidv4 } from 'uuid';

class SessionManager {
  private sessions: Map<string, ChatSession> = new Map();
  private readonly SESSION_TTL = 24 * 60 * 60 * 1000; // 24 hours

  constructor() {
    // Clean up expired sessions every hour
    setInterval(() => this.cleanupExpiredSessions(), 60 * 60 * 1000);
  }

  createSession(): string {
    const sessionId = uuidv4();
    const session: ChatSession = {
      id: sessionId,
      messages: [],
      createdAt: new Date(),
      lastActivity: new Date(),
    };
    
    this.sessions.set(sessionId, session);
    console.log(`Created new session: ${sessionId}`);
    return sessionId;
  }

  getSession(sessionId: string): ChatSession | undefined {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastActivity = new Date();
    }
    return session;
  }

  addMessage(sessionId: string, message: Message): void {
    const session = this.getSession(sessionId);
    if (session) {
      session.messages.push(message);
      session.lastActivity = new Date();
      console.log(`Added message to session ${sessionId}: ${message.content.slice(0, 50)}...`);
    }
  }

  clearSession(sessionId: string): boolean {
    const deleted = this.sessions.delete(sessionId);
    if (deleted) {
      console.log(`Cleared session: ${sessionId}`);
    }
    return deleted;
  }

  getSessionHistory(sessionId: string): Message[] {
    const session = this.getSession(sessionId);
    return session ? session.messages : [];
  }

  private cleanupExpiredSessions(): void {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [sessionId, session] of this.sessions.entries()) {
      if (now - session.lastActivity.getTime() > this.SESSION_TTL) {
        this.sessions.delete(sessionId);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      console.log(`Cleaned up ${cleanedCount} expired sessions`);
    }
  }

  getStats(): { totalSessions: number; activeSessions: number } {
    const now = Date.now();
    const activeSessions = Array.from(this.sessions.values()).filter(
      session => now - session.lastActivity.getTime() < 30 * 60 * 1000 // 30 minutes
    ).length;

    return {
      totalSessions: this.sessions.size,
      activeSessions,
    };
  }
}

export const sessionManager = new SessionManager();