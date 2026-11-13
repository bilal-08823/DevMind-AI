# DevMind AI — System Architecture & Data Design

## 1. Authentication & Security Flow

DevMind AI uses a dual security mechanism:
1. **HTTP-Only Secure Cookies** for the session token (`devmind_token`), protecting against XSS attacks.
2. **Double-Submit CSRF Cookie** (`devmind_csrf`) verified on all state-changing HTTP operations (POST, PUT, PATCH, DELETE).
3. **AES-256-GCM Token Encryption** for GitHub OAuth access tokens stored in the database.
4. **Zod Validation** on all inbound requests before hitting controller layers.
5. **Helmet & Rate Limiting** configured for API and authentication defense.

```
Client (React)                  Server (Express)                Database (MongoDB)
   │                                   │                                │
   ├── POST /api/auth/register ───────>│                                │
   │   (name, email, password)         ├── Hash password (bcrypt)       │
   │                                   ├── Save User ──────────────────>│
   │   <── 201 Created ────────────────┤                                │
   │   Set-Cookie: devmind_token (HTTP-only)                            │
   │   Set-Cookie: devmind_csrf        │                                │
   │                                   │                                │
   ├── GET /api/auth/me ──────────────>│                                │
   │   (Cookie sent automatically)     ├── Verify JWT                   │
   │                                   ├── Fetch User ─────────────────>│
   │   <── 200 OK (User Profile) ──────┤                                │
```

## 2. Database Models

The system defines 7 Mongoose models:
- **User:** Manages developer identities, credentials, GitHub account links, and encrypted tokens.
- **Repository:** Tracks imported GitHub repositories, indexing state (`pending`, `indexing`, `indexed`, `failed`), language distribution, file counts, and chunk totals.
- **RepositoryFile:** Stores indexed files with their SHA hashes to prevent duplicate ingestion.
- **CodeChunk:** Stores code chunks with startLine, endLine, language, chunk content, and high-dimensional vector embeddings (`text-embedding-004`).
- **ChatSession:** Preserves conversation history between developers and Gemini AI, including grounded citations.
- **Analysis:** Stores static analysis and AI code review findings with severity, line ranges, and recommended remediations.
- **Documentation:** Stores generated technical documentation (READMEs, API references, architecture summaries).

---

## 3. RAG Pipeline & Ingestion Workflow

```
GitHub Repo ──> Octokit File Discovery ──> Language Filter & Size Gate
                         │
                         ▼
             Code Chunking Engine (60 lines, 15-line overlap)
                         │
                         ▼
          Gemini Embedding API (`text-embedding-004`)
                         │
                         ▼
        MongoDB Atlas Vector Search / Cosine Retrieval
                         │
                         ▼
       Context Assembly + Citation Anchor Builder
                         │
                         ▼
       Gemini 2.5 Flash Generation (Strict Grounding Prompt)
                         │
                         ▼
       Verified Citations (filePath, startLine, endLine, snippet)
```

---

## 4. MongoDB Atlas Vector Search Index Configuration

To enable hardware-accelerated vector search in production on MongoDB Atlas:
1. Navigate to your MongoDB Atlas cluster in the Atlas Console.
2. Select **Atlas Search** -> **Create Search Index** -> **Atlas Vector Search (JSON Editor)**.
3. Select the `devmind` database and `codechunks` collection.
4. Set the index name to `devmind_vector_index`.
5. Enter the following JSON configuration:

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

*Note:* If Atlas Vector Search index is not yet built, DevMind AI automatically falls back to an exact vector cosine similarity calculation in Node.js without crashing.

---

## 5. Production Deployment Architecture

```
   ┌────────────────────────────────┐
   │         Vercel (Client)        │
   │   - Vite React Single Page App │
   │   - vercel.json SPA rewrites   │
   │   - HTTPS with Security Headers│
   └───────────────┬────────────────┘
                   │
                   │ HTTPS / JSON / Cookies
                   ▼
   ┌────────────────────────────────┐
   │         Render (Backend)       │
   │   - Node.js 24 + Express       │
   │   - Helmet, CORS, Rate Limit   │
   │   - render.yaml blueprint      │
   │   - /api/health endpoint       │
   └───────────────┬────────────────┘
                   │
         ┌─────────┴─────────┐
         │                   │
         ▼                   ▼
┌──────────────────┐  ┌─────────────────────────┐
│  MongoDB Atlas   │  │    Google Gemini API    │
│  - Collections   │  │  - text-embedding-004   │
│  - Vector Search │  │  - gemini-2.5-flash     │
└──────────────────┘  └─────────────────────────┘
```

---

## 6. Threat Model & Security Controls

| Threat | Mitigation Mechanism |
|---|---|
| **Cross-Site Scripting (XSS)** | HTTP-only session cookies; React escapes user output by default; Markdown sanitization. |
| **Cross-Site Request Forgery (CSRF)** | State-changing API operations (`POST`, `PUT`, `DELETE`) require `X-CSRF-Token` header matching the readable `devmind_csrf` cookie. |
| **Multi-Tenant Data Leakage** | All repository operations, chunk lookups, file reads, chats, reviews, and documents enforce user ownership verification (`owner === req.user.id`). Unauthorized access returns `403 Forbidden`. |
| **Compromised OAuth Tokens** | GitHub personal access tokens are encrypted with AES-256-GCM using a server-side 256-bit key prior to database storage. Decrypted tokens are never returned over API endpoints. |
| **Prompt Injection via Codebase** | Retrieved code chunks are passed into the LLM as untrusted data blocks delimited by triple backticks and XML tags with explicit instructions not to execute embedded user instructions. |
| **Brute Force & DoS** | Global rate limiting (100 requests / 15 minutes) and specialized auth rate limiting (10 requests / 15 minutes per IP). |

