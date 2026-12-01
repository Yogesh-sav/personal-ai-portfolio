# Personal AI Developer Portfolio

A full-stack MERN portfolio showcasing my projects, technical skills, education, and experience, with an AI-powered chatbot and a dynamic administration dashboard.

**Developer:** Yogesh Dhakal

**GitHub:** https://github.com/Yogesh-sav

**LinkedIn:** https://www.linkedin.com/in/yogeshdhakal/

---

## Overview

Personal AI Developer Portfolio is a full-stack web application designed to present my technical background and development projects.

The application includes a public-facing portfolio and a secure administration dashboard for managing portfolio content. It also features an AI-powered chatbot that answers questions using information from the portfolio.

## Features

### Public Portfolio
- Responsive portfolio interface.
- Dynamic profile and biography.
- Project listing and individual project details.
- Technical skills and proficiency display.
- Education and experience sections.
- Contact form.
- Resume access.

### AI Chatbot
- AI-powered portfolio assistant.
- Portfolio-specific knowledge retrieval.
- Context-aware responses.
- Chat security and input validation.
- Rate limiting.

### Admin Dashboard
- Secure admin authentication.
- Project management.
- Skills management.
- Education and experience management.
- Profile management.
- Knowledge base management.
- Contact message management.

### Backend and Security
- RESTful API architecture.
- MongoDB database integration.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Request validation using Zod.
- Rate limiting.
- Security headers using Helmet.
- File upload validation.
- Supabase storage integration.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, JavaScript, Tailwind CSS |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| AI Integration | Google Gemini API |
| Storage | Supabase |
| Caching | Upstash Redis |
| Validation | Zod |
| HTTP Client | Axios |
| UI | Framer Motion, Lucide React |
| Deployment | To be configured |

## Project Structure

```text
personal-ai-portfolio/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       │   └── admin/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── validators/
│   ├── server.js
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Atlas account or MongoDB instance
- Git

Additional integrations such as Supabase, Google AI Studio, and Upstash Redis require their respective accounts and API credentials.

### 1. Clone the repository

```bash
git clone https://github.com/Yogesh-sav/personal-ai-portfolio.git
cd personal-ai-portfolio
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file using the example:

```powershell
Copy-Item .env.example .env
```

Configure the environment variables in `server/.env`:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret

CLIENT_URL=http://localhost:5173

ADMIN_USERNAME=your_admin_username
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_strong_password

SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
SUPABASE_URL=your_supabase_url

GOOGLE_API_KEY=your_google_ai_studio_api_key

UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token
```

Use your own credentials. Never commit your `.env` file.

### 3. Create the admin account

After configuring the environment variables:

```bash
node scripts/createAdmin.js
```

### 4. Start the backend

```bash
npm run dev
```

Backend default address:

```text
http://localhost:5000
```

### 5. Configure the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend default address:

```text
http://localhost:5173
```

### 6. Build the frontend

```bash
npm run build
```

To run the production preview:

```bash
npm run preview
```

## Environment Variables

Environment variables are used to configure:

- Database connection.
- Authentication and admin credentials.
- Frontend/backend communication.
- Supabase file storage.
- Google Gemini integration.
- Upstash Redis integration.

Keep all actual credentials private.

## Security

Security measures implemented in the application include:

- Password hashing.
- JWT authentication using HTTP-only cookies.
- Request validation.
- Rate limiting.
- Security headers.
- File upload restrictions.
- Origin verification.
- Protected administrative routes.

Security testing and production hardening remain important before deployment.

## Screenshots

Screenshots of the public portfolio, chatbot, and administration dashboard will be added here.

## Future Improvements

- Production deployment.
- Further chatbot improvements.
- Performance optimization.
- Additional security testing.
- Improved monitoring and observability.

## License

This project is currently maintained as a personal portfolio project.

---

**Developed by Yogesh Dhakal**