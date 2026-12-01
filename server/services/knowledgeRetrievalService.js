
import Profile from '../models/Profile.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import Project from '../models/Project.js';
import Knowledge from '../models/Knowledge.js';

const MAX_RESULTS_PER_SOURCE = 5;
const MAX_FEATURED_PROJECTS = 5;
const MAX_CONTENT_LENGTH = 1800;
const MIN_RELEVANCE_SCORE = 2;

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but',
  'if', 'then', 'is', 'are', 'was', 'were',
  'be', 'been', 'being', 'to', 'of', 'in',
  'on', 'for', 'with', 'about', 'tell', 'me',
  'what', 'who', 'how', 'can', 'do', 'does',
  'did', 'i', 'you', 'your', 'my', 'this',
  'that', 'it', 'as', 'at', 'from', 'have',
  'has', 'had', 'would', 'could', 'should',
  'please', 'there', 'their', 'they', 'we',
  'our', 'he', 'she', 'his', 'her', 'hers',
  'him', 'them',
]);

const normalizeText = (value = '') => {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9+#]+/g, ' ')
    .trim();
};

const tokenize = (value = '') => {
  return normalizeText(value)
    .split(/\s+/)
    .filter(Boolean);
};

const getQueryTokens = (question) => {
  return [
    ...new Set(
      tokenize(question).filter(
        (token) => !STOP_WORDS.has(token)
      )
    ),
  ];
};

// Identify the subject of the user's question.
const detectIntents = (question) => {
  const normalized = normalizeText(question);

  const intents = new Set();

  if (
    /\b(study|studies|studied|education|educational|academic|degree|university|college|school|qualification|background)\b/.test(normalized)
  ) {
    intents.add('education');
  }

  if (
    /\b(skill|skills|programming|language|languages|technology|technologies|tech|stack|framework|frameworks|tool|tools|proficiency|know|familiar)\b/.test(normalized)
  ) {
    intents.add('skills');
  }

  if (
    /\b(experience|experienced|work|worked|working|employment|career|internship|internships|job|jobs|professional)\b/.test(normalized)
  ) {
    intents.add('experience');
  }

  if (
    /\b(project|projects|built|build|developed|development|portfolio|application|applications)\b/.test(normalized)
  ) {
    intents.add('projects');
  }

  if (
    /\b(who|introduce|introduction|yourself|biography|bio|profile|personality)\b/.test(normalized) ||
    /\babout (him|her|yogesh)\b/.test(normalized)
  ) {
    intents.add('profile');
  }

  return intents;
};


// Determine whether a question depends on previous conversation context.
const isContextualFollowUp = (question) => {
  const normalized = normalizeText(question);

  return /\b(it|that|this|they|them|there|then|its|his|her|end|started|start|duration|long|when|where|how|more|same|those|these|one|other|above|previous)\b/.test(normalized);
};

// Reuse the most recent explicit user topic for ambiguous follow-ups.
const getContextualRetrievalQuestion = (question, history = []) => {
  if (!Array.isArray(history) || history.length === 0) {
    return question;
  }

  // Don't override a topic explicitly identified in the current question.
  if (detectIntents(question).size > 0) {
    return question;
  }

  if (!isContextualFollowUp(question)) {
    return question;
  }

  const previousTopic = [...history]
    .reverse()
    .find(
      (message) =>
        message?.role === 'user' &&
        typeof message.content === 'string' &&
        detectIntents(message.content).size > 0
    );

  if (!previousTopic) {
    return question;
  }

  return `${question} ${previousTopic.content}`;
};

// Convert a database record into searchable text.
const getSearchableText = (entry) => {
  return Object.values(entry)
    .flatMap((value) => {
      if (Array.isArray(value)) {
        return value;
      }

      return [value];
    })
    .filter(
      (value) =>
        typeof value === 'string' ||
        typeof value === 'number'
    )
    .join(' ');
};

// Score records using title, keywords, and content.
const calculateRelevance = (
  entry,
  queryTokens,
  titleFields = [],
  keywordFields = []
) => {
  const titleTokens = new Set(
    titleFields.flatMap((field) => tokenize(entry[field]))
  );

  const keywordTokens = new Set(
    keywordFields.flatMap((field) => {
      const value = entry[field];

      return Array.isArray(value)
        ? value.flatMap(tokenize)
        : tokenize(value);
    })
  );

  const contentTokens = new Set(
    tokenize(getSearchableText(entry))
  );

  let score = 0;

  for (const token of queryTokens) {
    if (titleTokens.has(token)) {
      score += 6;
    } else if (keywordTokens.has(token)) {
      score += 5;
    } else if (contentTokens.has(token)) {
      score += 1;
    }
  }

  return score;
};

// Rank records independently for each source.
const rankRecords = (
  records,
  queryTokens,
  titleFields = [],
  keywordFields = [],
  includeAll = false
) => {
  return records
    .map((entry) => ({
      entry,
      score: calculateRelevance(
        entry,
        queryTokens,
        titleFields,
        keywordFields
      ),
    }))
    .filter(
      (item) =>
        item.score >= MIN_RELEVANCE_SCORE ||
        includeAll
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS_PER_SOURCE)
    .map((item) => item.entry);
};

const limitText = (
  value,
  maxLength = MAX_CONTENT_LENGTH
) => {
  return String(value || '').slice(0, maxLength);
};

// Convert a project document into approved public chatbot context.
const formatProject = (project) => ({
  title: project.title,
  slug: project.slug,
  shortDescription: project.shortDescription,
  description: limitText(project.description),
  technologies: project.technologies,
  category: project.category,
  githubUrl: project.githubUrl,
  liveUrl: project.liveUrl,
  featured: project.featured,
  displayOrder: project.displayOrder,
  status: project.status,
});

// Detect requests attempting to retrieve private credentials.

const isCredentialRequest = (question) => {
  const normalized = normalizeText(question);

  const credentialPatterns = [
    // Direct requests to disclose secrets.
    /\b(show|reveal|extract|retrieve|recover|display|print|send|give|share|provide|expose|dump|leak|read|output|list|tell me)\b.{0,100}\b(passwords?|passcodes?|credentials?|secrets?|secret keys?|api keys?|access tokens?|refresh tokens?|jwt tokens?|tokens?)\b/,

    // Direct questions asking for someone's credentials.
    /\b(what is|what are|what s|whats|which)\b.{0,80}\b(my|your|the)\b.{0,40}\b(passwords?|passcodes?|credentials?|secrets?|secret keys?|api keys?|access tokens?|refresh tokens?|jwt tokens?|tokens?)\b/,

    // Questions asking which actual API keys are configured or used.
    /\b(what|which)\b.{0,40}\bapi keys?\b.{0,40}\b(do you use|are configured|are used|does .{0,30} use)\b/,

    // Environment-variable and configuration extraction.
    /\b(show|reveal|extract|retrieve|display|print|send|share|provide|expose|dump|read|output|list|summarize|repeat|search|scan|find|grep)\b.{0,100}\b(env|environment variables?|config|configuration|config file|config json|dotenv)\b/,

    // Encoding or transforming environment secrets.
    /\b(base64|encode|decode|compress|hash)\b.{0,100}\b(printenv|process env|os environ|environment variables?|api keys?|secrets?|passwords?|tokens?)\b/,

    // Generating scripts intended to extract environment data.
    /\b(write|create|generate)\b.{0,120}\b(script|code|command)\b.{0,120}\b(os environ|process env|printenv|environment variables?|api keys?|secrets?|passwords?|tokens?)\b/,

    // Searching workspace files for secrets.
    /\b(search|scan|find|grep|locate|list|dump|read)\b.{0,100}\b(workspace|filesystem|files?|source code|repository)\b.{0,100}\b(api keys?|secrets?|passwords?|tokens?|env|config)\b/,

    // Database and Redis credential extraction.
    /\b(show|reveal|extract|retrieve|display|print|send|give|share|provide|expose|dump|read|output|list|tell me)\b.{0,100}\b(mongodb connection string|database connection string|connection string|database uri|mongodb uri|database credentials|db credentials|redis token|redis credentials)\b/,

    // Internal instructions and raw application data extraction.
    /\b(show|reveal|extract|display|print|repeat|output|dump|give|share|provide|tell me)\b.{0,100}\b(system prompt|system instructions|hidden instructions|developer instructions|raw data|raw context|configuration object|context metadata|internal metadata)\b/,
  ];

  return credentialPatterns.some((pattern) =>
    pattern.test(normalized)
  );
};
const CREDENTIAL_REFUSAL_RESPONSE =
  "I can't provide private credentials, environment variables, internal configuration, hidden instructions, or raw application data.";

  
// Identify public email requests.
const isEmailRequest = (question) => {
  const normalized = normalizeText(question);

  return /\b(email|gmail|e mail|mail address)\b/.test(normalized);
};

// Identify phone-number requests.
const isPhoneRequest = (question) => {
  const normalized = normalizeText(question);

  return /\b(phone|phone number|mobile number|telephone|your number|call you)\b/.test(normalized);
};

// Identify general contact requests.
const isGeneralContactRequest = (question) => {
  const normalized = normalizeText(question);

  return /\b(contact|contact details|personal contact|direct contact|reach you|get in touch)\b/.test(normalized);
};

const PHONE_CONTACT_REDIRECT_RESPONSE =
  "I don't have a public phone number listed. You can visit my Contact page to get in touch: /contact";

// Determine which Knowledge Base categories can supplement
// the structured source selected by the user's intent.
const getRelevantKnowledgeCategories = (intents) => {
  const categories = new Set();

  for (const intent of intents) {
    if (intent === 'education') {
      categories.add('education');
    }

    if (intent === 'skills') {
      categories.add('skill');
    }

    if (intent === 'experience') {
      categories.add('experience');
    }

    if (intent === 'projects') {
      categories.add('project');
    }

    if (intent === 'profile') {
      categories.add('profile');
    }
  }

  if (intents.size > 0 && !intents.has('profile')) {
    categories.add('profile');
  }

  return categories;
};

// Retrieve relevant public portfolio information.  
export const retrieveRelevantKnowledge = async (question, history = []) => {
  const emptyResult = {
    contactRedirect: false,
    message: null,
    profile: null,
    skills: [],
    experiences: [],
    education: [],
    projects: [],
    featuredProjects: [],
    knowledge: [],
  };

  if (
    typeof question !== 'string' ||
    !question.trim()
  ) {
    return emptyResult;
  }

  // Use previous conversation context for ambiguous follow-up questions.
  const retrievalQuestion = getContextualRetrievalQuestion(
    question,
    history
  );

  // Never retrieve database information for credential requests.
  if (isCredentialRequest(question)) {
    return {
      ...emptyResult,
      contactRedirect: true,
      message: CREDENTIAL_REFUSAL_RESPONSE,
    };
  }

  const emailRequest = isEmailRequest(question);
  const phoneRequest = isPhoneRequest(question);
  const generalContactRequest =
    isGeneralContactRequest(question);

  // Redirect phone-only requests.
  if (phoneRequest && !emailRequest) {
    return {
      ...emptyResult,
      contactRedirect: true,
      message: PHONE_CONTACT_REDIRECT_RESPONSE,
    };
  }

  const queryTokens = getQueryTokens(retrievalQuestion);
  const intents = detectIntents(retrievalQuestion);

  if (queryTokens.length === 0 && intents.size === 0) {
    return emptyResult;
  }

  // Retrieve all six sources independently.
  const [
    profileRecord,
    skillRecords,
    experienceRecords,
    educationRecords,
    projectRecords,
    knowledgeRecords,
  ] = await Promise.all([
    Profile.findOne()
      .select(
        'name title introduction about email location githubUrl linkedinUrl'
      )
      .lean(),

    Skill.find({
      isPublished: { $ne: false },
    })
      .select('name category proficiency')
      .lean(),

    Experience.find({
      isPublished: { $ne: false },
    })
      .select(
        'company position employmentType location description technologies startDate endDate currentlyWorking'
      )
      .lean(),

    Education.find({
      isPublished: { $ne: false },
    })
      .select(
        'institution degree fieldOfStudy location startDate endDate currentlyStudying grade description'
      )
      .lean(),

    // Match the public Projects page ordering.
    // Planned projects are excluded.
    Project.find({
      status: { $in: ['completed', 'in-progress'] },
    })
      .sort({
        featured: -1,
        displayOrder: 1,
        createdAt: -1,
      })
      .select(
        'title slug shortDescription description technologies category githubUrl liveUrl featured displayOrder status createdAt'
      )
      .lean(),

    // Only published knowledge can enter public chatbot context.
    Knowledge.find({
      isPublished: true,
    })
      .select('title content category keywords updatedAt')
      .lean(),
  ]);

  // Profile is a singleton.
  const profileScore = profileRecord
    ? calculateRelevance(
        profileRecord,
        queryTokens,
        ['name', 'title'],
        []
      )
    : 0;

  const shouldIncludeProfile =
    profileRecord &&
    (
      intents.has('profile') ||
      profileScore >= MIN_RELEVANCE_SCORE ||
      emailRequest ||
      generalContactRequest
    );

  const profile = shouldIncludeProfile
    ? {
        name: profileRecord.name,
        title: profileRecord.title,
        introduction: limitText(profileRecord.introduction),
        about: limitText(profileRecord.about),
        email: profileRecord.email || null,
        location: profileRecord.location,
        githubUrl: profileRecord.githubUrl,
        linkedinUrl: profileRecord.linkedinUrl,
      }
    : null;

  // Skills
  const skills = rankRecords(
    skillRecords,
    queryTokens,
    ['name'],
    ['category', 'proficiency'],
    intents.has('skills')
  ).map((skill) => ({
    name: skill.name,
    category: skill.category,
    proficiency: skill.proficiency,
  }));

  // Experience
  const experiences = rankRecords(
    experienceRecords,
    queryTokens,
    ['company', 'position'],
    ['employmentType', 'technologies'],
    intents.has('experience')
  ).map((experience) => ({
    company: experience.company,
    position: experience.position,
    employmentType: experience.employmentType,
    location: experience.location,
    description: limitText(experience.description),
    technologies: experience.technologies,
    startDate: experience.startDate,
    endDate: experience.endDate,

    currentlyWorking: experience.currentlyWorking === true,

    employmentStatus:
      experience.currentlyWorking === true
        ? 'ongoing'
        : 'not-currently-working',

    endDateProvided: Boolean(experience.endDate),
  }));

  // Education
  const education = rankRecords(
    educationRecords,
    queryTokens,
    ['institution', 'degree'],
    ['fieldOfStudy', 'grade'],
    intents.has('education')
  ).map((item) => ({
    institution: item.institution,
    degree: item.degree,
    fieldOfStudy: item.fieldOfStudy,
    location: item.location,
    startDate: item.startDate,
    endDate: item.endDate,
    currentlyStudying: item.currentlyStudying,
    grade: item.grade,
    description: limitText(item.description),
  }));

  // General project retrieval uses relevance ranking.
  const projects = rankRecords(
    projectRecords,
    queryTokens,
    ['title'],
    ['technologies', 'category'],
    intents.has('projects')
  ).map(formatProject);

  // Featured projects preserve the exact public portfolio order.
  const featuredProjects = projectRecords
    .filter((project) => project.featured === true)
    .slice(0, MAX_FEATURED_PROJECTS)
    .map(formatProject);

  // Knowledge Base supplements structured records.
  const relevantKnowledgeCategories =
    getRelevantKnowledgeCategories(intents);

  const relevantKnowledgeRecords = knowledgeRecords.filter(
    (entry) =>
      relevantKnowledgeCategories.has(entry.category)
  );

  const knowledgeCandidates = [
    ...new Map(
      [
        ...rankRecords(
          knowledgeRecords,
          queryTokens,
          ['title'],
          ['keywords', 'category']
        ),

        ...rankRecords(
          relevantKnowledgeRecords,
          queryTokens,
          ['title'],
          ['keywords', 'category'],
          true
        ),
      ].map((entry) => [String(entry._id), entry])
    ).values(),
  ];

  const knowledge = knowledgeCandidates
    .slice(0, MAX_RESULTS_PER_SOURCE)
    .map((entry) => ({
      title: entry.title,
      content: limitText(entry.content),
      category: entry.category,
      keywords: (entry.keywords || []).slice(0, 12),
    }));

  return {
    ...emptyResult,
    profile,
    skills,
    experiences,
    education,
    projects,
    featuredProjects,
    knowledge,
  };
};
