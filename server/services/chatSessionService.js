import { randomBytes } from 'node:crypto';
import { getRedisClient } from '../config/redis.js';

export const CHAT_SESSION_TTL_SECONDS = 30 * 60;
export const MAX_HISTORY_MESSAGES = 10;

const SESSION_COOKIE_NAME = 'portfolio_chat_session';
const SESSION_KEY_PREFIX = 'portfolio-chat:session:';
const MAX_MESSAGE_LENGTH = 1200;
const MAX_SUMMARY_LENGTH = 4000;

const isValidSessionId = (sessionId) => {
  return (
    typeof sessionId === 'string' &&
    /^[a-f0-9]{64}$/.test(sessionId)
  );
};

const getCookieOptions = () => {
  const configuredSameSite =
    process.env.CHAT_COOKIE_SAME_SITE?.toLowerCase();

  const sameSite = ['lax', 'strict', 'none'].includes(
    configuredSameSite
  )
    ? configuredSameSite
    : process.env.NODE_ENV === 'production'
      ? 'none'
      : 'lax';

  return {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === 'production' ||
      sameSite === 'none',
    sameSite,
    path: '/api/chat',
  };
};

const createEmptySession = () => ({
  version: 1,
  summary: '',
  messages: [],
});

const normalizeSession = (value) => {
  if (!value || typeof value !== 'object') {
    return createEmptySession();
  }

  const messages = Array.isArray(value.messages)
    ? value.messages
        .filter(
          (message) =>
            message &&
            ['user', 'model'].includes(message.role) &&
            typeof message.content === 'string'
        )
        .slice(-MAX_HISTORY_MESSAGES)
        .map((message) => ({
          role: message.role,
          content: message.content.slice(
            0,
            MAX_MESSAGE_LENGTH
          ),
        }))
    : [];

  return {
    version: 1,
    summary:
      typeof value.summary === 'string'
        ? value.summary.slice(0, MAX_SUMMARY_LENGTH)
        : '',
    messages,
  };
};

export const getOrCreateChatSession = async (req, res) => {
  const redis = getRedisClient();

  let sessionId = req.cookies?.[SESSION_COOKIE_NAME];

  if (!isValidSessionId(sessionId)) {
    sessionId = randomBytes(32).toString('hex');

    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...getCookieOptions(),
      maxAge: CHAT_SESSION_TTL_SECONDS * 1000,
    });
  }

  const redisKey = `${SESSION_KEY_PREFIX}${sessionId}`;

  const storedSession = await redis.get(redisKey);

  const session = normalizeSession(storedSession);

  // Refresh the inactivity expiration.
  await redis.set(redisKey, session, {
    ex: CHAT_SESSION_TTL_SECONDS,
  });

  // Refresh the browser cookie expiration as well.
  res.cookie(SESSION_COOKIE_NAME, sessionId, {
    ...getCookieOptions(),
    maxAge: CHAT_SESSION_TTL_SECONDS * 1000,
  });

  return {
    sessionId,
    session,
  };
};

// Retrieve an existing visitor session without creating a new one.
export const getChatSession = async (req, res) => {
  const sessionId = req.cookies?.[SESSION_COOKIE_NAME];

  // A visitor without a valid session starts with an empty conversation.
  if (!isValidSessionId(sessionId)) {
    return createEmptySession();
  }

  const redis = getRedisClient();
  const redisKey = `${SESSION_KEY_PREFIX}${sessionId}`;

  const storedSession = await redis.get(redisKey);

  // Clear an expired or missing session cookie.
  if (!storedSession) {
    res.clearCookie(
      SESSION_COOKIE_NAME,
      getCookieOptions()
    );

    return createEmptySession();
  }

  const session = normalizeSession(storedSession);

  // Refresh inactivity expiration when the conversation is restored.
  await redis.set(redisKey, session, {
    ex: CHAT_SESSION_TTL_SECONDS,
  });

  res.cookie(SESSION_COOKIE_NAME, sessionId, {
    ...getCookieOptions(),
    maxAge: CHAT_SESSION_TTL_SECONDS * 1000,
  });

  return session;
};

export const saveChatSession = async (sessionId, session) => {
  if (!isValidSessionId(sessionId)) {
    throw new Error('Invalid chat session identifier');
  }

  const redis = getRedisClient();
  const normalizedSession = normalizeSession(session);

  await redis.set(
    `${SESSION_KEY_PREFIX}${sessionId}`,
    normalizedSession,
    {
      ex: CHAT_SESSION_TTL_SECONDS,
    }
  );
};

export const deleteChatSession = async (req, res) => {
  const redis = getRedisClient();

  const sessionId = req.cookies?.[SESSION_COOKIE_NAME];

  if (isValidSessionId(sessionId)) {
    await redis.del(
      `${SESSION_KEY_PREFIX}${sessionId}`
    );
  }

  res.clearCookie(
    SESSION_COOKIE_NAME,
    getCookieOptions()
  );
};