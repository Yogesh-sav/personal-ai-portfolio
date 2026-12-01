const isAvailabilityQuestion = (question) => {
  const normalized = String(question || '').toLowerCase();

  const patterns = [
    /\b(open to|available for|looking for|seeking|accepting|taking on)\b.{0,70}\b(work|jobs?|internships?|freelance|freelancing|projects?|opportunities|clients?)\b/,
    /\b(freelance|freelancing|internship|internships|employment)\b.{0,50}\b(availability|available|open to)\b/,
    /\b(availability|available)\b.{0,50}\b(work|jobs?|internships?|freelance|projects?|opportunities)\b/,
  ];

  return patterns.some((pattern) => pattern.test(normalized));
};

const isProfessionalExperienceQuestion = (question) => {
  const normalized = String(question || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (/\bexperience\s+(with|using)\b/.test(normalized)) {
    return /\b(professional|work|employment|career)\b/.test(normalized);
  }

  const patterns = [
    /\b(professional|work|employment|career)\s+(experience|history|background)\b/,
    /\b(work|employment)\s+history\b/,
    /\b(where|which company|what company)\b.{0,40}\b(worked|employed|interned)\b/,
    /\b(has|have|had|does|did)\b.{0,35}\b(worked|jobs?|internships?|employment)\b/,
    /\b(professional|work)\b.{0,25}\b(experience|background)\b/,
  ];

  return patterns.some((pattern) => pattern.test(normalized));
};

const isFeaturedProjectsQuestion = (question) => {
  const normalized = String(question || '').toLowerCase();

  return (
    /\b(featured|highlighted|spotlight)\b.{0,40}\b(projects?|work)\b/.test(normalized) ||
    /\b(projects?|work)\b.{0,40}\b(featured|highlighted|spotlight)\b/.test(normalized)
  );
};

const isPublicEmailQuestion = (question) => {
  return /\b(email|e-mail|gmail|mail address)\b/i.test(
    String(question || '')
  );
};

export const getDeterministicPortfolioReply = (
  question,
  portfolioContext
) => {
  const responses = [];

  // Professional experience
  if (isProfessionalExperienceQuestion(question)) {
    const experiences = Array.isArray(portfolioContext?.experiences)
      ? portfolioContext.experiences
      : [];

    if (experiences.length === 0) {
      responses.push(
        "Currently, no professional experience is listed in Yogesh Dhakal's public portfolio. His projects and academic work provide other ways to explore his technical skills and development experience."
      );
    }
  }

  // Work and freelance availability
  if (isAvailabilityQuestion(question)) {
    responses.push(
      "Yogesh's portfolio does not currently specify whether he is open to internships, freelance projects, or other opportunities. Visitors can contact him through the Contact page to discuss potential opportunities: /contact"
    );
  }

  // Featured projects
  if (isFeaturedProjectsQuestion(question)) {
    const featuredProjects = Array.isArray(
      portfolioContext?.featuredProjects
    )
      ? portfolioContext.featuredProjects
      : [];

    if (featuredProjects.length === 0) {
      responses.push(
        "No featured projects are currently listed in Yogesh's public portfolio."
      );
    } else {
      const projectList = featuredProjects
        .map((project, index) => {
          const lines = [
            `${index + 1}. **${project.title}**`,
          ];

          const description =
            project.shortDescription || project.description;

          if (description) {
            lines.push(`   ${description}`);
          }

          if (
            Array.isArray(project.technologies) &&
            project.technologies.length > 0
          ) {
            lines.push(
              `   Technologies: ${project.technologies.join(', ')}`
            );
          }

          return lines.join('\n');
        })
        .join('\n\n');

      responses.push(
        `Yogesh's featured projects are:\n\n${projectList}`
      );
    }
  }

  // Public email
  if (isPublicEmailQuestion(question)) {
    const email = portfolioContext?.profile?.email;

    if (typeof email === 'string' && email.trim()) {
      responses.push(
        `Yogesh's public email address is ${email.trim()}.`
      );
    } else {
      responses.push(
        "A public email address is not currently available in Yogesh's portfolio. Please visit /contact to get in touch."
      );
    }
  }

  // Return deterministic response, or null to use Gemini.
  return responses.length > 0
    ? responses.join('\n\n')
    : null;
};
