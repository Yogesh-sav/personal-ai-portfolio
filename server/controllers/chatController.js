
import {
  retrieveRelevantKnowledge,
} from '../services/knowledgeRetrievalService.js';

import {
  generatePortfolioAnswer,
} from '../services/geminiService.js';

import {
  getOrCreateChatSession,
  getChatSession,
  saveChatSession,
  deleteChatSession,
  MAX_HISTORY_MESSAGES,
} from '../services/chatSessionService.js';

import {
  getDeterministicPortfolioReply,
} from '../services/deterministicChatService.js';

// Public: retrieve the current visitor's conversation.
export const getChatHistory = async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');

    const session = await getChatSession(req, res);

    // Convert the backend's model role into the frontend's assistant role.
    const messages = session.messages.map((message) => ({
      role: message.role === 'model' ? 'assistant' : 'user',
      content: message.content,
    }));

    return res.status(200).json({
      success: true,
      data: {
        messages,
        hasConversation: messages.length > 0,
      },
    });
  } catch (error) {
    console.error(
      'Failed to retrieve chat history:',
      error.message
    );

    return res.status(503).json({
      success: false,
      message: 'Unable to restore your conversation. Please try again.',
    });
  }
};

// Public: receive a visitor message and generate a response.
export const sendChatMessage = async (req, res) => {
  try {
    const { message } = req.body;

    res.set('Cache-Control', 'no-store');

    const { sessionId, session } =
      await getOrCreateChatSession(req, res);

    const portfolioContext =
      await retrieveRelevantKnowledge(
        message,
        session.messages
      );

      let reply;

      if (
        portfolioContext.contactRedirect &&
        portfolioContext.message
      ) {
        // Handle credential refusals and phone redirection.
        reply = portfolioContext.message;
      } else {
        // Check whether the question has a deterministic answer.
        const deterministicReply = getDeterministicPortfolioReply(
          message,
          portfolioContext
        );

        if (deterministicReply) {
          reply = deterministicReply;
        } else {
          // Use Gemini for questions requiring natural-language reasoning.
          reply = await generatePortfolioAnswer({
            question: message,
            history: session.messages,
            summary: session.summary,
            portfolioContext,
          });
        }
      }

    const updatedMessages = [
      ...session.messages,
      {
        role: 'user',
        content: message,
      },
      {
        role: 'model',
        content: reply,
      },
    ].slice(-MAX_HISTORY_MESSAGES);

    await saveChatSession(sessionId, {
      summary: session.summary,
      messages: updatedMessages,
    });

    return res.status(200).json({
      success: true,
      data: {
        reply,
      },
    });
  } catch (error) {
    console.error(
      'Chat request failed:',
      error.message
    );

    return res.status(503).json({
      success: false,
      message:
        'The assistant is temporarily unavailable. Please try again.',
    });
  }
};

// Public: clear the visitor's conversation.
export const clearChatConversation = async (req, res) => {
  try {
    await deleteChatSession(req, res);

    return res.status(200).json({
      success: true,
      message: 'Conversation cleared successfully.',
    });
  } catch (error) {
    console.error(
      'Failed to clear chat session:',
      error.message
    );

    return res.status(503).json({
      success: false,
      message: 'Unable to clear the conversation. Please try again.',
    });
  }
};
