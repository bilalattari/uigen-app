# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# First-time setup
npm run setup          # installs deps, generates Prisma client, runs migrations

# Development
npm run dev            # start dev server with Turbopack
npm run dev:daemon     # start dev server in background (logs → logs.txt)

# Production
npm run build
npm run start

# Code quality
npm run lint           # ESLint

# Testing
npm run test           # run all Vitest tests
npx vitest run src/path/to/file.test.ts  # run a single test file

# Database
npm run db:reset       # wipe and re-run migrations (dev only)
npx prisma migrate dev # apply new migrations
npx prisma studio      # open Prisma GUI
```

All `next` and `prisma` commands require the `NODE_OPTIONS='--require ./node-compat.cjs'` prefix (already handled by the npm scripts).

Set `ANTHROPIC_API_KEY` in `.env` to enable real AI responses; without it the app uses `MockLanguageModel`.

## Architecture

UIGen is an AI-powered React component generator with live preview. The user describes a UI in a chat panel; Claude uses tool calls to write files into a virtual (in-memory) file system; the files are transformed by Babel in the browser and rendered in a sandboxed iframe.

### Request lifecycle

1. User sends a message → `POST /api/chat` (Next.js route handler in `src/app/api/chat/route.ts`)
2. The route calls `streamText` (Vercel AI SDK) with the Claude model and two tools:
   - `str_replace_editor` — view/create/edit files via string replacement (`src/lib/tools/str-replace.ts`)
   - `file_manager` — rename/delete files (`src/lib/tools/file-manager.ts`)
3. Streaming response is consumed by `useChat` in `FileSystemProvider` (`src/lib/contexts/file-system-context.tsx`), which intercepts tool call results and applies them to `VirtualFileSystem`
4. `PreviewFrame` (`src/components/preview/PreviewFrame.tsx`) watches the VFS, builds an import map, transforms JSX with `@babel/standalone`, and injects the bundle into an iframe

### Virtual File System

`VirtualFileSystem` (`src/lib/file-system.ts`) is a pure in-memory class backed by a `Map`. It is the single source of truth for generated code. The context (`FileSystemProvider`) exposes it to the whole app and serialises it to JSON for persistence.

### State management

- `ChatProvider` (`src/lib/contexts/chat-context.tsx`) — wraps Vercel AI SDK's `useChat`; owns message history and submit logic
- `FileSystemProvider` (`src/lib/contexts/file-system-context.tsx`) — owns the VFS instance, handles AI tool results, exposes active-file selection

### Authentication & persistence

- JWT in HTTP-only cookies; 7-day expiry (`src/lib/auth.ts`, `src/middleware.ts`)
- Server actions in `src/actions/` handle sign-up, sign-in, sign-out, project CRUD
- Projects store serialised `messages` and VFS `data` (both JSON strings) in SQLite via Prisma (`prisma/schema.prisma`)
- Anonymous users get session-only state; authenticated users can persist/switch projects

### UI layout

Three-panel layout in `src/app/main-content.tsx`:
- **Left (35%)** — `ChatInterface` (message list + input)
- **Right (65%)** — tab-switched between:
  - **Preview** — `PreviewFrame` (live iframe)
  - **Code** — `FileTree` + `CodeEditor` (Monaco)

### Key paths

| Path | Purpose |
|------|---------|
| `src/app/api/chat/route.ts` | AI streaming endpoint |
| `src/lib/file-system.ts` | VirtualFileSystem implementation |
| `src/lib/contexts/file-system-context.tsx` | VFS React context + tool handling |
| `src/lib/contexts/chat-context.tsx` | Chat React context |
| `src/lib/provider.ts` | Language model factory + MockLanguageModel |
| `src/lib/prompts/generation.tsx` | System prompt for component generation |
| `src/components/preview/PreviewFrame.tsx` | Babel transform + iframe rendering |
| `prisma/schema.prisma` | DB schema (User, Project) |

### Conventions

- `"use client"` directive on any component that uses browser APIs or hooks
- Path alias `@/*` maps to `src/*`
- shadcn/ui components live in `src/components/ui/`; use New York style with neutral base colour and Tailwind CSS v4
- The AI always generates components at virtual path `/App.jsx` as the entry point, using Tailwind for styling
