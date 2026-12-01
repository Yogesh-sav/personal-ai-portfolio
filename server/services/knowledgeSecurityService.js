
const PLACEHOLDER_VALUE =
  /^(?:example|sample|placeholder|redacted|changeme|change_me|dummy|your[_-].*|xxx+|\*{3,}|\.{3,}|<[^>]+>)$/i;

const SECRET_PATTERNS = [
  {
    label: 'Private key',
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i,
  },
  {
    label: 'AWS access key',
    pattern: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    label: 'Google API key',
    pattern: /\bAIza[0-9A-Za-z_-]{35}\b/,
  },
  {
    label: 'GitHub token',
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/,
  },
  {
    label: 'Slack token',
    pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/,
  },
  {
    label: 'Stripe secret key',
    pattern: /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b/,
  },
  {
    label: 'MongoDB connection credentials',
    pattern: /\bmongodb(?:\+srv)?:\/\/[^/\s:@]+:[^@\s]+@/i,
  },
  {
    label: 'Redis connection credentials',
    pattern: /\bredis(?:s)?:\/\/[^/\s:@]+:[^@\s]+@/i,
  },
  {
    label: 'JWT token',
    pattern: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
  },
];

const ASSIGNMENT_PATTERNS = [
  {
    label: 'Hardcoded credential',
    pattern:
      /\b(?:api[_-]?key|client[_-]?secret|secret[_-]?key|access[_-]?token|refresh[_-]?token|auth[_-]?token|password)\b\s*[:=]\s*["']?([A-Za-z0-9._~+/=-]{8,})/i,
  },
  {
    label: 'Database or application secret',
    pattern:
      /\b(?:MONGODB_URI|DATABASE_URL|REDIS_URL|JWT_SECRET|GOOGLE_API_KEY|GEMINI_API_KEY|RESEND_API_KEY)\b\s*=\s*["']?([^\s"'`]+)/i,
  },
];

const isPlaceholder = (value) => {
  return PLACEHOLDER_VALUE.test(String(value || '').trim());
};

// Check public Knowledge fields for recognizable credentials.
// Never return the matched secret or the original content.
export const findSensitiveKnowledgeContent = ({
  title = '',
  content = '',
  keywords = [],
} = {}) => {
  const searchableContent = [
    title,
    content,
    ...(Array.isArray(keywords) ? keywords : []),
  ].join('\n');

  for (const item of SECRET_PATTERNS) {
    if (item.pattern.test(searchableContent)) {
      return {
        detected: true,
        type: item.label,
      };
    }
  }

  for (const item of ASSIGNMENT_PATTERNS) {
    const match = searchableContent.match(item.pattern);

    if (match && !isPlaceholder(match[1])) {
      return {
        detected: true,
        type: item.label,
      };
    }
  }

  return {
    detected: false,
    type: null,
  };
};

