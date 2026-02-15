# HealthVault - AI-Powered Health Management Platform

## Overview

HealthVault is a full-stack health management web application that allows users to track medications, log symptoms, store lab results, monitor vital signs trends, and interact with an AI health assistant. It uses a "Medical Professional" aesthetic with a clean blue/green/white color palette.

The app follows a monorepo structure with three main directories:
- `client/` — React SPA frontend
- `server/` — Express.js backend API
- `shared/` — Shared types, schemas, and route definitions used by both client and server

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (`client/`)
- **Framework**: React with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state management
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives with Tailwind CSS
- **Styling**: Tailwind CSS with CSS variables for theming, custom medical-professional color palette defined in `client/src/index.css`
- **Forms**: React Hook Form with Zod validation via `@hookform/resolvers`
- **Charts**: Recharts for vitals trend visualization
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Icons**: Lucide React
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend (`server/`)
- **Framework**: Express.js on Node.js with TypeScript (run via `tsx`)
- **API Pattern**: RESTful JSON API under `/api/*` prefix
- **Authentication**: Replit Auth (OpenID Connect) with Passport.js, session-based with `connect-pg-simple` for session storage in PostgreSQL
- **AI Integration**: OpenAI API (via Replit AI Integrations) for chat assistant, symptom analysis, and lab result interpretation. Uses SSE streaming for chat responses.
- **Build**: Custom build script (`script/build.ts`) using Vite for client and esbuild for server, outputting to `dist/`

### Shared Layer (`shared/`)
- **Schema**: Drizzle ORM table definitions in `shared/schema.ts` with models split into `shared/models/auth.ts` and `shared/models/chat.ts`
- **Validation**: Zod schemas generated from Drizzle schemas via `drizzle-zod`
- **Route Contracts**: `shared/routes.ts` defines API route paths, methods, and input/output schemas used by both client and server

### Database
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- **Schema Push**: `npm run db:push` uses `drizzle-kit push` to sync schema to database
- **Migrations**: Output directory is `./migrations`
- **Tables**:
  - `users` — User accounts (Replit Auth, varchar ID with UUID default)
  - `sessions` — Express session storage (required for Replit Auth)
  - `conversations` — AI chat conversations
  - `messages` — AI chat messages (linked to conversations)
  - `medications` — User medication tracking (name, dosage, frequency, taken status)
  - `symptoms` — Symptom logs with severity and optional AI analysis
  - `lab_results` — Lab test results with optional AI interpretation
  - `vitals` — Vital sign readings (type, value, date) for trend tracking

### Replit Integrations (`server/replit_integrations/`)
Pre-built integration modules:
- **auth/** — Replit Auth setup with OIDC, Passport.js, session management, and user upsert
- **chat/** — AI chat with conversation CRUD and SSE streaming via OpenAI
- **audio/** — Voice chat capabilities (recording, playback, speech-to-text, text-to-speech)
- **image/** — AI image generation via OpenAI's gpt-image-1
- **batch/** — Batch processing utilities with rate limiting and retries

### Key Scripts
- `npm run dev` — Development server with Vite HMR
- `npm run build` — Production build (Vite client + esbuild server)
- `npm start` — Run production build
- `npm run db:push` — Push Drizzle schema to PostgreSQL
- `npm run check` — TypeScript type checking

### Protected Routes Pattern
Frontend uses a `ProtectedRoute` wrapper component that checks auth state and redirects to `/landing` if unauthenticated. Backend routes use `isAuthenticated` middleware. User ID is extracted from `req.user.claims.sub`.

## External Dependencies

- **PostgreSQL** — Primary database (provisioned via Replit, `DATABASE_URL` env var required)
- **OpenAI API** — AI features (chat, symptom analysis, lab interpretation). Configured via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables
- **Replit Auth (OIDC)** — Authentication provider. Requires `ISSUER_URL`, `REPL_ID`, and `SESSION_SECRET` environment variables
- **Google Fonts** — Inter, Plus Jakarta Sans, DM Sans, Fira Code, Geist Mono, Architects Daughter font families