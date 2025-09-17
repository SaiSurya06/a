import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { sessionManager } from '../services/sessionManager';
import { ragService } from '../services/ragService';
import { Message } from '../types';

const router = express.Router();

// Create new chat session
router.post('/session', (req, res) => {
  try {
    const sessionId = sessionManager.createSession();
    res.json({ sessionId });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Send message and get response
router.post('/message', async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({ error: 'Session ID and message are required' });
    }

    const session = sessionManager.getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Add user message to session
    const userMessage: Message = {
      id: uuidv4(),
      content: message,
      sender: 'user',
      timestamp: new Date(),
      sessionId,
    };
    sessionManager.addMessage(sessionId, userMessage);

    // Set up Server-Sent Events for streaming response
    res.writeHead(200, {
      'Content-Type': 'text/plain',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    });

    // Process query with RAG
    const { response, sources } = await ragService.processQuery(message);

    // Stream the response
    const words = response.split(' ');
    for (let i = 0; i < words.length; i++) {
      const chunk = words.slice(0, i + 1).join(' ');
      res.write(`data: ${JSON.stringify({ content: chunk, done: false })}\n\n`);
      
      // Add delay for realistic streaming effect
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    // Send completion signal
    res.write(`data: ${JSON.stringify({ content: response, done: true, sources })}\n\n`);
    res.end();

    // Add bot message to session
    const botMessage: Message = {
      id: uuidv4(),
      content: response,
      sender: 'bot',
      timestamp: new Date(),
      sessionId,
    };
    sessionManager.addMessage(sessionId, botMessage);

  } catch (error) {
    console.error('Error processing message:', error);
    res.write(`data: ${JSON.stringify({ 
      content: 'I apologize, but I encountered an error while processing your request. Please try again.',
      done: true,
      error: true 
    })}\n\n`);
    res.end();
  }
});

// Get session history
router.get('/session/:sessionId/history', (req, res) => {
  try {
    const { sessionId } = req.params;
    const messages = sessionManager.getSessionHistory(sessionId);
    res.json({ messages });
  } catch (error) {
    console.error('Error getting session history:', error);
    res.status(500).json({ error: 'Failed to get session history' });
  }
});

// Clear session
router.delete('/session/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const cleared = sessionManager.clearSession(sessionId);
    
    if (cleared) {
      res.json({ message: 'Session cleared successfully' });
    } else {
      res.status(404).json({ error: 'Session not found' });
    }
  } catch (error) {
    console.error('Error clearing session:', error);
    res.status(500).json({ error: 'Failed to clear session' });
  }
});

// Get server stats
router.get('/stats', (req, res) => {
  try {
    const sessionStats = sessionManager.getStats();
    res.json({
      sessions: sessionStats,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ error: 'Failed to get stats' });
  }
});

export default router;