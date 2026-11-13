# DevMind AI

> Understand your codebase. Find answers. Build better software.

DevMind AI is an AI-powered GitHub repository intelligence platform. It enables software developers, engineering teams, and open-source contributors to connect GitHub repositories, index source code, ask grounded architectural questions with exact source citations, detect potential code quality and security issues, and generate comprehensive technical documentation.

---

## Architecture Overview

DevMind AI is architected as a production-ready monorepo:

```
devmind-ai/
  client/               # React 18 + Vite frontend with Tailwind CSS
    src/
      api/              # Axios instance with CSRF protection and endpoints
      components/       # UI library & application layouts (Navbar, Sidebar)
      pages/            # Landing, Login, Register, Dashboard, Repositories, Chat, Review, Docs
      routes/           # ProtectedRoute and router configuration
      store/            # Zustand global authentication and workspace state
  server/               # Node.js + Express backend (ES Modules)
    src/
      config/           # Environment validation & MongoDB connection
      controllers/      # Request handlers (auth, repositories, chat, analysis, docs)
      middleware/       # Authentication, CSRF verification, rate limiting, error handler
      models/           # Mongoose schemas (User, Repository, RepositoryFile, CodeChunk, etc.)
      routes/           # Express route definitions
      services/         # Core business logic
      utils/            # JWT signing, AES-256-GCM encryption, responses
      validators/       # Zod request payload schemas
    tests/              # Self-contained integration tests using MongoMemoryServer
  docs/                 # Architecture, security, and integration guides
```

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React, Zustand, TanStack Query, Axios, React Router, Recharts, React Markdown
- **Backend:** Node.js 24, Express.js, MongoDB Atlas with Mongoose, JWT authentication with secure HTTP-only cookies and CSRF protection, bcrypt password hashing, Zod validation, Helmet, Express rate limit
- **AI & RAG:** Google Gemini API (`@google/genai`), Gemini Embeddings (`text-embedding-004`), MongoDB Atlas Vector Search
- **Security:** AES-256-GCM encryption for OAuth tokens, double-submit CSRF protection, parameterized queries, strict ownership checks

---

## Getting Started

### 1. Prerequisites
- Node.js >= 18.x (tested on v24.20.0)
- npm >= 9.x
- MongoDB (local instance or MongoDB Atlas URI)

### 2. Environment Setup
Copy the example environment file in `server/`:
```bash
cp server/.env.example server/.env
```
Fill in the values in `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/devmind
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long
COOKIE_SECRET=your_super_secret_cookie_key_at_least_32_characters
FRONTEND_URL=http://localhost:5173
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback
GEMINI_API_KEY=your_gemini_api_key
GEMINI_CHAT_MODEL=gemini-2.5-flash
GEMINI_EMBEDDING_MODEL=text-embedding-004
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Running the Application
To run both backend server and frontend client concurrently:
```bash
npm run dev
```

Or run them individually:
```bash
npm run dev:server   # Starts Express backend on http://localhost:5000
npm run dev:client   # Starts Vite React frontend on http://localhost:5173
```

### 5. Running Automated Tests
The test suite utilizes in-memory MongoDB (`mongodb-memory-server`) and requires no external database setup:
```bash
npm test
```
All 34 automated unit, integration, and live RAG workflow tests will execute and report test counts.

### 6. Production Deployment

#### Frontend on Vercel
1. Connect your Git repository to [Vercel](https://vercel.com).
2. Set Framework Preset to **Vite**.
3. Set Root Directory to `client`.
4. Configure Environment Variable:
   - `VITE_API_URL`: `https://your-devmind-api.onrender.com/api`
5. Deploy. `client/vercel.json` ensures client-side routing rewrites and security headers are applied automatically.

#### Backend on Render
1. Connect your repository to [Render](https://render.com).
2. Select **Blueprint** and point to `server/render.yaml` (or create a Web Service with Root Directory `server`).
3. Set Environment Variables:
   - `NODE_ENV`: `production`
   - `PORT`: `5000`
   - `FRONTEND_URL`: `https://your-devmind-app.vercel.app`
   - `COOKIE_SAME_SITE`: `none` (required for cross-domain cookie authentication)
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: Random 32+ character string
   - `COOKIE_SECRET`: Random 32+ character string
   - `ENCRYPTION_KEY`: 64-character hex string (32 bytes)
   - `GEMINI_API_KEY`: Google Gemini API key
   - `GITHUB_CLIENT_ID`: GitHub OAuth App Client ID
   - `GITHUB_CLIENT_SECRET`: GitHub OAuth App Client Secret
   - `GITHUB_CALLBACK_URL`: `https://your-devmind-api.onrender.com/api/auth/github/callback`
4. Deploy. Health check endpoint `/api/health` monitors service uptime.

---

## MongoDB Atlas Vector Search Setup

To enable hardware-accelerated semantic retrieval on MongoDB Atlas:
1. In your Atlas cluster, go to **Search** -> **Create Search Index**.
2. Select **JSON Editor** under **Atlas Vector Search**.
3. Select database `devmind` and collection `codechunks`.
4. Name the index `devmind_vector_index`.
5. Paste:
```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 768,
      "similarity": "cosine"
    },
    {
      "type": "filter",
      "path": "repositoryId"
    }
  ]
}
```

---

## API Reference

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new developer account | No |
| `POST` | `/api/auth/login` | Login with email and password | No |
| `POST` | `/api/auth/logout` | Clear auth and CSRF cookies | Yes |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes |
| `GET` | `/api/auth/github` | Initiate GitHub OAuth authorization flow | No |
| `GET` | `/api/auth/github/callback` | OAuth callback to exchange code and link account | No |
| `GET` | `/api/repositories` | List all repositories owned by user | Yes |
| `POST` | `/api/repositories/import` | Import GitHub repo and trigger indexing pipeline | Yes |
| `GET` | `/api/repositories/:id` | Get repository details and indexing status | Yes (Owner) |
| `DELETE` | `/api/repositories/:id` | Delete repository and cascade file/chunk cleanup | Yes (Owner) |
| `POST` | `/api/repositories/:id/index` | Trigger re-indexing of repository | Yes (Owner) |
| `GET` | `/api/repositories/:id/files` | List indexed source files | Yes (Owner) |
| `GET` | `/api/repositories/:id/files/content` | Read source file content from database | Yes (Owner) |
| `GET` | `/api/repositories/:id/stats` | Aggregated language and indexing metrics | Yes (Owner) |
| `POST` | `/api/chat/:repoId` | Send query to Gemini RAG with source citations | Yes (Owner) |
| `GET` | `/api/chat/sessions` | List user chat sessions | Yes |
| `GET` | `/api/chat/sessions/:id` | Retrieve specific chat session history | Yes (Owner) |
| `DELETE` | `/api/chat/sessions/:id` | Delete chat session | Yes (Owner) |
| `POST` | `/api/analysis/:repoId/quality` | Run static and AI code quality audit | Yes (Owner) |
| `POST` | `/api/analysis/:repoId/security` | Run vulnerability and security audit | Yes (Owner) |
| `GET` | `/api/analysis/:repoId` | Fetch latest review reports | Yes (Owner) |
| `POST` | `/api/docs/:repoId/readme` | Generate structured README markdown | Yes (Owner) |
| `POST` | `/api/docs/:repoId/api` | Generate API endpoint specification markdown | Yes (Owner) |
| `GET` | `/api/docs/:repoId` | Fetch saved documentation | Yes (Owner) |

