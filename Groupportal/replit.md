# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Build**: esbuild (CJS bundle)

## Innovate X Platform

A student collaboration and performance tracking system built with React + Vite (frontend-only, all data persisted in localStorage).

### Users (10 predefined, password for all: `team123`)
- **Captain**: Selvakarshan C K — selvakarshanck.cs25@bitsathy.ac.in
- **Vice Captain**: Santhosh S — santhoshs.cs25@bitsathy.ac.in
- **Manager**: Yalini Sri T — yalinisrit.cs25@bitsathy.ac.in
- **Strategist**: Tharun M — tharunm.ad25@bitsathy.ac.in
- **Members**: Sudhir S, Naveen Karthi M, Nandhakishore L, Akilesh G, Nandhini K, Dhiya K N

### Role Permissions
- **captain**: Full access to everything
- **vice_captain**: Create/assign tasks, full access
- **manager**: Award AP points
- **strategist**: Create channels, approve/reject certificates
- **member**: Create projects, book slots, upload certificates

### 12 Modules / Routes
- `/login` — Auth (email + fixed password `team123`)
- `/dashboard` — AP leaderboard, AP trend chart, quick stats, Give AP dialog (manager+)
- `/projects` — Create projects, join requests, member list
- `/tasks` — Kanban board (pending → in_progress → review → completed)
- `/chat` — Multi-channel real-time-style chat (channels by strategist)
- `/slots` — Book skill practice slots for tomorrow
- `/certificates` — Upload certs, strategist approves/rejects
- `/files` — File upload simulation with categories
- `/spreadsheet` — Editable collaborative spreadsheet (captain can lock)
- `/meetings` — Schedule meetings with Google Meet link
- `/notifications` — Per-user notifications (overdue tasks, AP awards, etc.)
- `/analytics` — Charts: AP trend, ranking, task completion pie, skill usage bar

### File Storage
- **Real file upload**: Files and Certificates use the browser's IndexedDB (`ix_file_blobs`) to store actual file blobs
- **IndexedDB helper**: `lib/fileDb.ts` — `storeFile`, `getFileBlob`, `deleteFileBlob`, `downloadFile`, `openFile`
- Files persist across refreshes in the same browser; each member's uploads stay in their browser
- Files page: drag-and-drop anywhere on page, multi-file select, category picker on confirm
- Certificates page: PDF/image upload with drag-and-drop, click to view in new tab

### Architecture
- **State**: React Context (`lib/store.tsx`) with localStorage persistence (`ix_` prefixed keys)
- **Types**: `lib/types.ts`
- **Storage helpers**: `lib/storage.ts`
- **Initial data**: `lib/data.ts` (seeded on first load)
- **Layout**: Responsive sidebar (desktop) + Sheet drawer (mobile)
- **Routing**: Wouter (`App.tsx`) with protected routes
- **UI**: shadcn/ui + Tailwind CSS v4 + Framer Motion animations
- **Charts**: Recharts

### Design
- Electric Indigo/Purple primary color
- Plus Jakarta Sans font
- Dark sidebar + light content area
- Framer Motion page transitions

### Key Files
- `artifacts/innovate-x/src/lib/store.tsx` — AppContext, all actions
- `artifacts/innovate-x/src/lib/types.ts` — All TypeScript interfaces
- `artifacts/innovate-x/src/lib/data.ts` — Predefined users + seed data
- `artifacts/innovate-x/src/lib/storage.ts` — localStorage helpers
- `artifacts/innovate-x/src/App.tsx` — Routes + providers
- `artifacts/innovate-x/src/components/layout.tsx` — Sidebar + mobile header
- `artifacts/innovate-x/src/pages/` — 12 page components

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
