
# Degen Chess — MVP Task Plan (One-Task-at-a-Time)

**Goal**: ship a devnet MVP where two wallets can create/join a match link, fund an on-chain SOL escrow, play a legal chess game in-browser with realtime sync, and settle to the winner with a 2.5% fee.

**Rules for execution**  
- Do tasks **strictly in order**.  
- Each task is **small, testable**, one concern only.  
- Each task lists **Start**, **End**, **How to test**, **Files touched**, **Command(s)**.  
- If a task fails, **revert** and fix before moving on.

---

## Phase 0 — Repo, Tooling, CI

### 0001 — Initialize monorepo
**Start**: empty directory.  
**End**: `degen-chess/` with `pnpm-workspace.yaml` and root `package.json`.  
**Test**: `pnpm -v` works; `pnpm -w -s list` runs.  
**Files**: `/package.json`, `/pnpm-workspace.yaml`  
**Commands**:
```bash
mkdir degen-chess && cd degen-chess
pnpm init -y
printf "packages:
  - 'apps/*'
  - 'packages/*'
  - 'programs/*'
  - 'infra/*'
" > pnpm-workspace.yaml
```

### 0002 — Add base tooling
**Start**: repo from 0001.  
**End**: eslint + prettier + typescript config at root.  
**Test**: `pnpm eslint --version`, `pnpm -w lint` runs (even if no files).  
**Files**: `.eslintrc.cjs`, `.prettierrc`, `tsconfig.base.json`  
**Commands**:
```bash
pnpm add -D -w eslint prettier typescript @typescript-eslint/parser @typescript-eslint/eslint-plugin
echo 'module.exports={root:true,env:{es2021:true,node:true},extends:["eslint:recommended","plugin:@typescript-eslint/recommended"],parser:"@typescript-eslint/parser",plugins:["@typescript-eslint"],ignorePatterns:["dist","node_modules"]}' > .eslintrc.cjs
echo '{"singleQuote": true, "semi": false, "printWidth": 100}' > .prettierrc
echo '{"compilerOptions":{"target":"ES2021","module":"ESNext","moduleResolution":"Bundler","strict":true,"resolveJsonModule":true,"types":[]}}' > tsconfig.base.json
```

### 0003 — Set up Git + CI skeleton
**Start**: repo from 0002.  
**End**: `.github/workflows/ci.yml` running `pnpm i`, `pnpm -w build`, `pnpm -w lint`.  
**Test**: push -> CI triggers and passes.  
**Files**: `.github/workflows/ci.yml`  
**Commands**:
```bash
git init && git add . && git commit -m "chore: init"
mkdir -p .github/workflows
cat > .github/workflows/ci.yml <<'YAML'
name: ci
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: corepack enable
      - run: pnpm -v
      - run: pnpm install --frozen-lockfile
      - run: pnpm -w lint || true
      - run: pnpm -w build || true
YAML
```

---

## Phase 1 — Apps Scaffolds

### 0101 — Scaffold Next.js app (apps/web)
**Start**: 0003.  
**End**: `apps/web` Next.js (App Router, TS).  
**Test**: `pnpm --filter web dev` boots on localhost.  
**Files**: `apps/web/**`  
**Commands**:
```bash
pnpm create next-app apps/web --ts --eslint --app --src-dir --import-alias "@/*"
cd apps/web && pnpm add react-chessboard chess.js
```

### 0102 — Add basic landing + routes
**Start**: 0101.  
**End**: Landing page `/`, authed group `/match/[slug]` placeholder.  
**Test**: Visit both routes; see distinct headings.  
**Files**: `apps/web/app/page.tsx`, `apps/web/app/match/[slug]/page.tsx`  
**Commands**:
```bash
# Edit files to render simple <h1>...
```

### 0103 — Scaffold API service (apps/api) with Fastify
**Start**: 0003.  
**End**: `apps/api` with Fastify + zod, health route.  
**Test**: `pnpm --filter api dev` serves `/healthz` 200.  
**Files**: `apps/api/**`  
**Commands**:
```bash
mkdir -p apps/api/src
pnpm add -D -w tsx
pnpm --filter api add fastify zod
cat > apps/api/src/index.ts <<'TS'
import Fastify from 'fastify'
const app = Fastify()
app.get('/healthz', async () => ({ ok: true }))
app.listen({ port: 4000, host: '0.0.0.0' })
TS
# Add scripts in apps/api/package.json: { "dev": "tsx src/index.ts" }
```

### 0104 — Add shared types package
**Start**: 0103.  
**End**: `packages/types` exporting zod DTOs (Match, Move).  
**Test**: web + api import from `@types`.  
**Files**: `packages/types/src/index.ts`, `package.json`  
**Commands**:
```bash
mkdir -p packages/types/src
cat > packages/types/package.json <<'JSON'
{"name":"@types-dc","version":"0.0.1","type":"module","main":"src/index.ts","license":"MIT"}
JSON
cat > packages/types/src/index.ts <<'TS'
import { z } from 'zod'
export const MatchCreate = z.object({ stakeLamports: z.number().int().positive() })
export const MovePost = z.object({ matchId: z.string().uuid(), san: z.string() })
export type MatchCreate = z.infer<typeof MatchCreate>
export type MovePost = z.infer<typeof MovePost>
TS
```

---

## Phase 2 — Realtime (Supabase) wiring (skeleton only)

### 0201 — Create Supabase project + .env entries
**Start**: dashboards available.  
**End**: `.env.local` in web + api with `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SERVICE_ROLE` (api only).  
**Test**: env loaded (`console.log` in dev).  
**Files**: `apps/web/.env.local`, `apps/api/.env`  
**Commands**: (manual copy of keys).

### 0202 — Web: Supabase client + channel util
**Start**: 0201.  
**End**: `apps/web/lib/realtime/client.ts` exporting single supabase client; `matchChannel(id)`.  
**Test**: open console; subscribe/unsubscribe without errors.  
**Files**: `apps/web/lib/realtime/**`  
**Commands**:
```bash
pnpm --filter web add @supabase/supabase-js
# implement createClient and channel helper
```

### 0203 — API: Supabase server client
**Start**: 0201.  
**End**: `apps/api/src/realtime.ts` server-side broadcast function `broadcastMove`.  
**Test**: call function from a sample route; observe no error (check channel presence in logs).  
**Files**: `apps/api/src/realtime.ts`  
**Commands**:
```bash
pnpm --filter api add @supabase/supabase-js
```

---

## Phase 3 — Auth (SIWS) + Wallet Adapter (web only)

### 0301 — Add Solana wallet adapter (web)
**Start**: 0101.  
**End**: Wallet connect button working (devnet).  
**Test**: Can connect Phantom/Solflare in browser; displays pubkey.  
**Files**: `apps/web/lib/wallet/**`, components.  
**Commands**:
```bash
pnpm --filter web add @solana/wallet-adapter-react   @solana/wallet-adapter-base   @solana/wallet-adapter-react-ui   @solana/wallet-adapter-wallets   @solana/web3.js
```

### 0302 — Implement SIWS message compose/sign
**Start**: 0301.  
**End**: Button that signs a SIWS message and POSTs signature to API.  
**Test**: API logs base58 signature + address.  
**Files**: `apps/web/components/wallet/SignIn.tsx`  
**Commands**: (implement with `signMessage` from adapter).

### 0303 — API: Verify SIWS + mint JWT
**Start**: 0302.  
**End**: `/auth/siws` verifies signature, issues short-lived JWT cookie.  
**Test**: Subsequent API call sees `req.user.wallet`.  
**Files**: `apps/api/src/auth/**`  
**Commands**:
```bash
pnpm --filter api add jose cookie
```

---

## Phase 4 — DB schema (Postgres via Prisma)

### 0401 — Add Prisma + client
**Start**: 0103.  
**End**: Prisma initialized in `apps/api`.  
**Test**: `pnpm --filter api prisma migrate dev --name init` succeeds.  
**Files**: `apps/api/prisma/schema.prisma`  
**Commands**:
```bash
pnpm --filter api add -D prisma
pnpm --filter api add @prisma/client
pnpm --filter api prisma init
```

### 0402 — Define minimal tables
**Start**: 0401.  
**End**: `users`, `matches`, `moves` per architecture.  
**Test**: migration succeeds; tables exist.  
**Files**: `apps/api/prisma/schema.prisma`  
**Commands**: edit schema, then:
```bash
pnpm --filter api prisma migrate dev -n "base"
```

### 0403 — Seed script (optional handles)
**Start**: 0402.  
**End**: seed creates one demo user + one pending match.  
**Test**: `SELECT * FROM matches` returns 1.  
**Files**: `apps/api/prisma/seed.ts`  
**Commands**:
```bash
pnpm --filter api prisma db seed
```

---

## Phase 5 — Match lifecycle (off-chain)

### 0501 — API: POST /matches (create)
**Start**: 0402.  
**End**: returns `{id, slug, stakeLamports, arbiter}`.  
**Test**: cURL returns 201 + JSON; row created.  
**Files**: `apps/api/src/routes/matches.ts`  
**Commands**:
```bash
# implement Fastify route with zod (MatchCreate) and Prisma create
```

### 0502 — Web: Create match UI
**Start**: 0501.  
**End**: button creates match; displays invite link.  
**Test**: clicking yields a slug; link opens room.  
**Files**: `apps/web/app/dashboard/page.tsx`

### 0503 — API: GET /matches/:id
**Start**: 0501.  
**End**: returns match details.  
**Test**: cURL 200 with JSON.  
**Files**: `apps/api/src/routes/matches.ts`

### 0504 — Web: Room loads match + presence
**Start**: 0503.  
**End**: `/match/[slug]` fetches match; joins presence channel.  
**Test**: two tabs show 2 online.

---

## Phase 6 — Chess board + move validation

### 0601 — Web: Add `react-chessboard` board
**Start**: 0101.  
**End**: visible board; you can drag pieces (no rules).  
**Test**: piece moves visually.  
**Files**: `apps/web/components/board/Board.tsx`

### 0602 — Web: Bind to `chess.js`
**Start**: 0601.  
**End**: only legal moves allowed; FEN updates in state.  
**Test**: illegal moves blocked; FEN changes.  
**Files**: `apps/web/lib/chess/**`

### 0603 — API: POST /moves (server validation)
**Start**: 0503.  
**End**: accepts `{matchId, san}`; rebuilds game from DB moves; validates with chess.js; inserts new move.  
**Test**: cURL legal move 201; illegal -> 400.  
**Files**: `apps/api/src/routes/moves.ts`  
**Commands**:
```bash
pnpm --filter api add chess.js
```

### 0604 — Web: Send moves to API
**Start**: 0603.  
**End**: onDrop -> POST -> optimistic update on 200.  
**Test**: playing alternates turns; illegal produces toast error.  
**Files**: `apps/web/components/board/Board.tsx`

### 0605 — Realtime: broadcast moves
**Start**: 0203, 0603.  
**End**: API publishes move event on success; opponent receives and updates board.  
**Test**: Two browsers stay in sync.  
**Files**: `apps/api/src/realtime.ts`, `apps/web/lib/realtime/**`

### 0606 — Detect game end (server)
**Start**: 0603.  
**End**: After insert, server checks mate/stalemate/draw; writes match.status accordingly.  
**Test**: scripted mate updates status=finished.  
**Files**: `apps/api/src/services/game.ts`

---

## Phase 7 — Solana Program (Anchor) — escrow

### 0701 — Scaffold Anchor program
**Start**: toolchain installed.  
**End**: `programs/wager-escrow` compiles locally.  
**Test**: `anchor build` succeeds.  
**Files**: `programs/wager-escrow/**`  
**Commands**:
```bash
anchor init wager-escrow --javascript false
```

### 0702 — Define `Match` account + PDAs
**Start**: 0701.  
**End**: `state.rs` with Match fields (players, stake, status, arbiter, funded flags).  
**Test**: `anchor build` ok.  
**Files**: `programs/wager-escrow/src/state.rs`

### 0703 — Implement `create_match` instruction
**Start**: 0702.  
**End**: initializes account + vault PDA; writes stake + arbiter + expiry.  
**Test**: local test calls IX; account matches fields.  
**Files**: `instructions/create_match.rs`, `tests/create.ts`

### 0704 — Implement `join_match`
**Start**: 0703.  
**End**: sets opponent; basic checks.  
**Test**: test verifies p2 set.  

### 0705 — Implement `deposit`
**Start**: 0704.  
**End**: transfers lamports from signer to vault PDA; flips funded bit.  
**Test**: balances reflect; bitmask set.

### 0706 — Implement `submit_result`
**Start**: 0705.  
**End**: path A: winner+loser; path B: arbiter signer.  
**Test**: both paths write terminal state (winner index).

### 0707 — Implement `claim` (payout + fee)
**Start**: 0706.  
**End**: pays winner (97.5%), fee recipient (2.5%); closes vault + match.  
**Test**: balances correct to lamport; accounts closed.

### 0708 — Implement `cancel_timeout`
**Start**: 0707.  
**End**: if expiry && not funded both, refund funded party.  
**Test**: verified by test clock warp.

### 0709 — Export IDL
**Start**: 0707.  
**End**: IDL JSON available under `target/idl`.  
**Test**: file exists.  
**Commands**:
```bash
anchor build && ls target/idl
```

---

## Phase 8 — SDK + Program Deploy (devnet)

### 0801 — Create `packages/sdk` with IDL-based client
**Start**: 0709.  
**End**: `getProgram(connection, wallet)` helper; PDA helpers.  
**Test**: unit test constructs program client.  
**Files**: `packages/sdk/**`

### 0802 — Devnet deploy + program ID
**Start**: 0709.  
**End**: program deployed to devnet; program ID pinned in env.  
**Test**: `solana program show <id>` ok.  
**Commands**:
```bash
anchor deploy -p wager-escrow
```

### 0803 — Wire SDK into API settle facade
**Start**: 0801, 0802.  
**End**: API has functions to build/send IX for create/join/deposit/submit_result/claim.  
**Test**: dry-run to devnet succeeds for create+join (no SOL yet).  
**Files**: `apps/api/src/settle/**`

---

## Phase 9 — Wallet funding flow (UI -> chain)

### 0901 — Web: stake input + “Create Match (on-chain)”
**Start**: 0803.  
**End**: Button triggers on-chain `create_match`; store program-derived match address back to DB.  
**Test**: see tx sig + DB row updated with onchain keys.

### 0902 — Join flow
**Start**: 0901.  
**End**: opponent clicks link → triggers on-chain `join_match`.  
**Test**: tx succeeds; match shows both players onchain.

### 0903 — Deposits
**Start**: 0902.  
**End**: both players fund stake via `deposit`; UI reflects confirmations.  
**Test**: Helius/poller confirms; UI shows “Ready to start”.

### 0904 — Start gate
**Start**: 0903.  
**End**: server only enables move posting when both deposits confirmed.  
**Test**: before deposit → blocked; after → allowed.

---

## Phase 10 — Webhooks / Poller / Worker (arbiter)

### 1001 — API: Helius webhook endpoint
**Start**: 0903.  
**End**: `/webhooks/helius` verifies signature; logs events.  
**Test**: send sample payload; 200 OK.

### 1002 — Worker: settlement referee
**Start**: 0606.  
**End**: worker reads DB matches finished-by-checkmate; signs `submit_result` if not mutually settled.  
**Test**: mark match finished; worker submits IX; on-chain status terminal.

### 1003 — Worker: claim payout
**Start**: 1002.  
**End**: automatically calls `claim` after `submit_result`.  
**Test**: winner wallet receives lamports; fee wallet receives 2.5%.

### 1004 — Timeout refunds
**Start**: 0902.  
**End**: cron checks expired unfunded matches; calls `cancel_timeout`.  
**Test**: simulate expiry; funded party refunded.

---

## Phase 11 — Storage (PGN transcript)

### 1101 — API: PGN builder
**Start**: 0606.  
**End**: function builds PGN from moves table + headers.  
**Test**: sample game yields valid PGN text.

### 1102 — IPFS pin (web3.storage)
**Start**: 1101.  
**End**: store PGN; get CID; write to DB.  
**Test**: CID fetchable via gateway.  
**Files**: `apps/api/src/storage/**`

### 1103 — (Optional) write CID on-chain
**Start**: 0706.  
**End**: set `transcript_cid_opt` via small IX.  
**Test**: account shows CID bytes.

---

## Phase 12 — E2E happy path

### 1201 — Script: create+join+deposit two wallets (devnet)
**Start**: 0903.  
**End**: script completes the escrow funding path automatically.  
**Test**: returns tx sigs and DB ids.

### 1202 — Play a short game → checkmate
**Start**: 0605.  
**End**: moves sync; server detects mate.  
**Test**: match status=finished; PGN stored.

### 1203 — Settlement (mutual-consent)
**Start**: 1202.  
**End**: both users click “Confirm Result”; API sends IX; payout + fee.  
**Test**: lamports distribution correct (97.5/2.5).

### 1204 — Settlement (arbiter)
**Start**: 1202.  
**End**: loser refuses; worker finalizes; payout + fee.  
**Test**: same distribution via arbiter path.

---

## Phase 13 — Hardening (MVP-grade)

### 1301 — Server clocks enforcement
**Start**: 0603.  
**End**: server tracks ms remaining per side; timeouts mark finished.  
**Test**: force flag fall; result set to loss on time.

### 1302 — Idempotency keys for POST routes
**Start**: 0501.  
**End**: de-duplicate retries with `Idempotency-Key` header.  
**Test**: repeated POST produces one effect.

### 1303 — Basic rate limits
**Start**: 0103.  
**End**: per-IP/per-wallet caps on sensitive routes.  
**Test**: exceed -> 429.

### 1304 — Unit tests critical paths
**Start**: all.  
**End**: tests for move validation, end detection, payout math.  
**Test**: `pnpm -w test` green.

---

## Phase 14 — Minimal Deploy (devnet)

### 1401 — Web deploy (Vercel)
**Start**: 0102.  
**End**: `WEB_URL` live; envs configured.  
**Test**: open landing; navigate to dashboard.

### 1402 — API + Worker deploy (Fly.io/Railway)
**Start**: 0103.  
**End**: `API_URL` live; `/healthz` 200; cron/worker running.  
**Test**: webhook calls reach API; worker logs.

### 1403 — Env sanity
**Start**: 1401/1402.  
**End**: all secrets present; wallet adapter connects on production origin.  
**Test**: create+join works from live site.

---

## Phase 15 — Cut MVP

### 1501 — Smoke test checklist
**Start**: 1403.  
**End**: document pass/fail for: connect → create → join → deposit → play → settle → payout → fee.  
**Test**: checklist all PASS, at least one end-to-end run recorded with links to tx sigs.

### 1502 — Tag release
**Start**: 1501.  
**End**: `v0.1.0-devnet` git tag + release notes.  
**Test**: tag exists; changelog posted.

---

## Appendix — Commands / Notes

- Run all: `pnpm -w install`
- Web: `pnpm --filter web dev`
- API: `pnpm --filter api dev`
- Worker: `pnpm --filter worker dev` (once scaffolded)
- Program: `anchor build && anchor deploy -p wager-escrow`
- Use devnet airdrops for testing stakes.
