# Degen Chess — System Architecture (v1)

Fast sketch: Lichess-style UX + SOL escrow wagers. You create a link → both players fund escrow → play in-browser → winner (or our referee) settles → 2.5% fee skimmed.

Below is a production-ready, **monorepo** layout with clear state boundaries, trust model, and open-source building blocks.

---

## Tech stack (decisions with references)

- **Frontend**: Next.js (React, TS), `react-chessboard` + `chess.js` for UI + rules. citeturn3search2turn0search22turn0search21  
- **Wallets**: Solana Wallet Adapter (web) with SIWS for auth sessions. citeturn0search14turn5search6  
- **On-chain**: Solana program via **Anchor**; funds held in a PDA “vault” (lamports). citeturn0search11turn2search0  
- **Realtime**: Supabase Realtime (WebSocket channels: moves, clocks, presence). citeturn3search4  
- **RPC + webhooks**: Helius webhooks to watch program logs and settlement txs. citeturn1search2turn1search8  
- **Storage** (match transcript): IPFS/Filecoin via web3.storage or Arweave SDK. citeturn6search10turn6search1

Optional swap-ins:
- Colyseus for authoritative multiplayer server (if you prefer a game server over DB-driven realtime). citeturn3search0

---

## Monorepo: file + folder structure

```txt
degen-chess/
├─ apps/
│  ├─ web/                            # Next.js app router (SSR/ISR)
│  │  ├─ app/
│  │  │  ├─ (marketing)/              # landing, docs, tos
│  │  │  ├─ (authed)/
│  │  │  │  ├─ dashboard/
│  │  │  │  └─ match/[slug]/          # live match room (board, chat, clocks)
│  │  ├─ components/
│  │  │  ├─ board/                    # React board wrapper + move highlighting
│  │  │  ├─ wallet/                   # connect, SIWS, balance, fee notices
│  │  │  ├─ match/                    # lobby UI, invite link, ready states
│  │  │  └─ ui/                       # buttons, toasts, modals
│  │  ├─ lib/
│  │  │  ├─ chess/                    # chess.js helpers, PGN/FEN utils
│  │  │  ├─ realtime/                 # Supabase channels, presence, cursors
│  │  │  ├─ wallet/                   # wallet-adapter setup, SIWS client
│  │  │  ├─ api/                      # typed client to apps/api (tRPC/REST)
│  │  │  └─ storage/                  # web3.storage / arweave helpers
│  │  └─ env.mjs
│  ├─ api/                            # Node service (Fastify/Nest or tRPC)
│  │  ├─ src/
│  │  │  ├─ auth/                     # SIWS verification -> issue JWT
│  │  │  ├─ matches/                  # match CRUD, integrity checks
│  │  │  ├─ moves/                    # validate moves server-side (chess.js)
│  │  │  ├─ settle/                   # talks to programs/wager-escrow
│  │  │  ├─ webhooks/helius/          # settlement confirmations, retries
│  │  │  ├─ storage/                  # write PGN to IPFS/Arweave
│  │  │  └─ db/                       # Prisma/SQL schema, migrations
│  │  └─ .env
│  └─ worker/                         # settlement-oracle + cron jobs
│     ├─ listeners/                   # Helius webhook consumers
│     ├─ crank/                       # finalize matches by referee key
│     └─ tasks/                       # expiry, refunds, stale match cleanup
│
├─ packages/
│  ├─ sdk/                            # TS client for on-chain program (IDL)
│  ├─ ui/                             # shared UI kit (shadcn optional)
│  └─ types/                          # zod types, shared DTOs
│
├─ programs/
│  └─ wager-escrow/                   # Anchor program (Rust)
│     ├─ src/
│     │  ├─ lib.rs
│     │  ├─ instructions/
│     │  │  ├─ create_match.rs
│     │  │  ├─ join_match.rs
│     │  │  ├─ deposit.rs
│     │  │  ├─ submit_result.rs       # winner, loser, draw, referee override
│     │  │  ├─ claim.rs               # payout & fee skim
│     │  │  └─ cancel_timeout.rs
│     │  └─ state.rs                  # Match account, enums, errors
│     ├─ Anchor.toml
│     └─ tests/                       # anchor tests + bankrun
│
├─ infra/
│  ├─ db/                             # schema.sql, prisma schema
│  ├─ docker/                         # local stack: db, supabase, worker
│  ├─ helius/                         # webhook config examples
│  └─ scripts/                        # deploy, IDL export, airdrop, etc.
└─ pnpm-workspace.yaml
```

---

## What each part does

### `programs/wager-escrow` (Anchor program)
- **Owns the money path**. Creates a PDA “vault” per match, holds **lamports** from both players, enforces payout and **2.5% fee** to `fee_recipient`. Uses PDAs for deterministic accounts. citeturn0search11turn2search0
- **Instructions**:
  - `create_match`: initialize `Match` account with creator, stake, expiry, optional arbiter (referee).
  - `join_match`: bind opponent, sanity-check stake params.
  - `deposit`: SystemProgram transfer of lamports to vault PDA; track `funded_side`.
  - `submit_result`: two paths:
    1) **Mutual-consent**: winner + loser signatures (trust-minimized).  
    2) **Referee**: a designated authority (our service) settles if loser refuses or disconnects.
  - `claim`: winner pulls funds; program skims 2.5% to `fee_recipient`; closes vault + `Match` if terminal.
  - `cancel_timeout`: if opponent never joins/funds before `expiry`, allow refund.
- Minimal on-chain state: `Match { players[2], stake_lamports, funded_mask, status, created_at, arbiter, transcript_cid_opt }`.

> Notes: funds are lamports; no SPL tokens required. Vault is a PDA derived from seeds like `["match", match_pubkey]`. citeturn2search0

**Open source to borrow**: Anchor escrow patterns (Paulx tutorial + examples) show account flows & CPIs; adapt to lamport vault and fee skim. citeturn1search0turn1search3turn1search9

### `apps/web` (Next.js)
- UI, routing, and **board**. Use `react-chessboard` for rendering and `chess.js` for rules/validation client-side; server re-validates. citeturn0search22turn0search21
- **Wallets** via Wallet Adapter; **SIWS** for sessions (no private keys on server). citeturn0search14turn5search6
- Realtime subscriptions to match channels (moves/clock/presence) through Supabase Realtime. citeturn3search4

### `apps/api` (Node)
- **Auth**: verify SIWS message, mint short-lived JWT, attach wallet address to session. citeturn5search6
- **Match service**: creates match slug + invites, sanity checks wagers, posts “intent” before on-chain calls.
- **Move service**: receives client moves, runs `chess.js` validation server-side, records PGN/FEN; flags illegal moves / timeouts. citeturn0search21
- **Settlement facade**: constructs & submits Anchor IX for `submit_result` / `claim`. On completion, pins transcript (PGN + metadata) to IPFS or Arweave; writes CID to DB and (optionally) on-chain `transcript_cid_opt`. citeturn6search10turn6search1
- **Webhook handler**: consumes Helius webhooks to confirm program logs, retry idempotently, and update UI. citeturn1search2

### `apps/worker` (settlement-oracle)
- Listens to game termination events (checkmate, resign, timeout).
- If mutual-consent settlement doesn’t occur, **referee key** submits `submit_result` on-chain.
- Cron: cleans dead lobbies, triggers `cancel_timeout`, reconciles any failed payouts.
- Receives **Helius** events to ensure finality & retries. citeturn1search8

### `packages/sdk`
- IDL-driven TS client for the Anchor program; wraps **@solana/kit** / web3.js v1.x compat as needed; exports helpers for PDAs & instruction building. citeturn4search1turn4search0

### `infra`
- Postgres schema, Supabase config, local docker compose (db + realtime + worker), Helius webhook templates.

---

## Where state lives (clear boundaries)

**On-chain (authoritative for funds)**
- `Match` account (tiny): player pubkeys, stake, status, arbiter, (optional) transcript CID.
- **Vault PDA** (lamports): holds both stakes until settlement; pays winner minus 2.5% fee.

**Off-chain DB (authoritative for game logic & UX)**
- `users(id, wallet, handle, created_at)`
- `matches(id, slug, p1, p2, stake, status, arbiter, transcript_cid, created_at, expires_at)`
- `moves(match_id, ply, san, fen, ms_remaining_p1, ms_remaining_p2, created_at)`
- `events(match_id, type, payload, created_at)` — resigns, draw offers, timeouts.

**Realtime / ephemeral**
- Supabase **Broadcast** channels per match for moves, clocks; **Presence** to show online status. citeturn3search4

**Cold storage**
- PGN + metadata pinned on **web3.storage** or **Arweave** for public auditability (optional CID written on-chain). citeturn6search10turn6search1

---

## Service connections (dataflow)

```
[Browser: Next.js]
   |  (Wallet Adapter + SIWS)                             (WS)
   |-- connect & sign-in -------------------------------> [API Auth]
   |                                                     /      |(HTTP) create match / join   (HTTP) post move       /     \ (webhook)
   |-------------------------------> [API Match/Move]  /       v
   | <-------------- realtime (Supabase channel) <----/     [Helius]
   |                                                         |       |                                              (notify tx)        |                                                               v
   |<----- UI updates (settled / payout) ----- [Worker/Referee] -> [Anchor Program]
```

- **Anchor program** only moves money. Everything else is off-chain + verifiable transcript.
- **Referee** path is the backstop for griefing (non-cooperative loser).  
- **Helius** webhooks confirm settlements and trigger retries if needed. citeturn1search2

---

## Trust + fairness model (concise)

- **Cheat prevention**: server re-validates every move via `chess.js`; clocks run server-side; clients are dumb UIs. citeturn0search21  
- **Settlement**: try **mutual-consent** first (winner+loser signatures). If not, **referee authority** (our worker) finalizes using stored transcript; transcript CID optionally anchored on-chain for audit.  
- **Timeouts**: program enforces basic join/fund timeouts; server enforces move clocks and submits result.

If you want zero reliance on our referee, replace with a **community arbiter set** (M-of-N signers) later.

---

## Open-source building blocks (drop-in)

- **Board UI**: `react-chessboard` (or Lichess `chessground` if you want GPL stack). citeturn0search22turn0search16  
- **Rules engine**: `chess.js` (legal moves, check, mate, draw detection). citeturn0search21  
- **Wallets**: Solana Wallet Adapter (web) + Mobile Wallet Adapter if you go mobile later. citeturn0search14turn0search10  
- **Solana SDK**: `@solana/kit` (web3.js v2 successor) or v1.x if you need stability. citeturn4search1turn4search0  
- **Anchor**: framework + escrow examples to pattern match CPIs/PDAs. citeturn0search11turn1search0  
- **Realtime**: Supabase Realtime/Presence. citeturn3search4  
- **Webhooks**: Helius transaction & program log webhooks. citeturn1search2  
- **Storage**: web3.storage (IPFS/Filecoin) or Arweave JS. citeturn6search10turn6search1

---

## Minimal DB schema (starter)

```sql
-- users
create table users (
  id uuid primary key default gen_random_uuid(),
  wallet text unique not null,
  handle text,
  created_at timestamptz default now()
);

-- matches
create table matches (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  p1 text not null,     -- wallet
  p2 text,              -- null until joined
  stake_lamports bigint not null,
  status text not null, -- created|funding|active|finished|canceled
  arbiter text,         -- referee pubkey
  transcript_cid text,
  created_at timestamptz default now(),
  expires_at timestamptz
);

-- moves (append-only)
create table moves (
  id bigserial primary key,
  match_id uuid references matches(id),
  ply int not null,
  san text not null,
  fen text not null,
  ms_p1 int not null,
  ms_p2 int not null,
  created_at timestamptz default now()
);
```

---

## Anchor program sketch (state & PDAs)

- **Seeds**
  - `match_pda = ["match", match_pubkey]`
  - `vault_pda = ["vault", match_pubkey]`

- **Flow**
  1) `create_match` → init `Match` (p1, stake, expiry, arbiter, fee_recipient).  
  2) `join_match` (p2) → bind opponent.  
  3) `deposit` (each) → transfer lamports to `vault_pda`.  
  4) `submit_result` → require `(winner && loser)` **OR** `arbiter` signer.  
  5) `claim` → pay `(2 * stake) * 97.5%` to winner; `2.5%` to fee vault; close.  
  6) `cancel_timeout` → if `now > expiry && !funded_both`, refund funded party.

> PDAs & `invoke_signed` enable the program to “sign” for vault transfers without a private key. citeturn2search0turn2search7

---

## Frontend match room (web)

- Board (`react-chessboard`) bound to a local `chess.js` instance; every local move posts to `apps/api`, which re-validates then broadcasts via Realtime to the opponent. citeturn0search22turn0search21turn3search4
- Wallet connect (Wallet Adapter), then **SIWS** sign-in to mint a session cookie. citeturn0search14turn5search6
- Escrow UX: both players see funding status, on-chain tx sigs, and a “Start” gate once both deposits confirmed by webhook.

---

## Realtime + settlement

- **Moves**: Supabase broadcast channels keyed by `match:{id}`; Presence shows both online. citeturn3search4
- **On-chain confirmations**: Helius webhook per program ID & match PDAs → worker finalizes DB rows and notifies clients. citeturn1search2
- **Referee**: worker signs `submit_result` with arbiter key when loser ghosts or time expires (server clocks are source of truth).

---

## Env + config (high level)

```
WEB_URL, API_URL
SOLANA_CLUSTER=devnet|mainnet-beta
RPC_URL=...
HELIUS_API_KEY=...
FEE_RECIPIENT=...
ARBITER_KEYPAIR=...        # worker
SIWS_DOMAIN=degenchess.xyz
WEB3STORAGE_TOKEN=...      # or ARWEAVE_JWK=...
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
```

---

## Local dev

- `pnpm dev` spins: Next.js, API, local Postgres, Supabase Realtime (docker), worker.  
- `anchor test` runs program tests (consider bankrun for fast local execution). citeturn0search7

---

## Future upgrades (optional)

- **Colyseus** authoritative rooms for ultra-low-latency clocks. citeturn3search0  
- **Oracle set**: replace single referee with M-of-N signers stored in `Match`.  
- **SPL token wagers** (USDC) & Token-2022 hooks; not required for SOL v1.  
- **Blinks/Actions** for link-based funding/joins.

---

## Key references (you’ll actually use)

- Next.js framework. citeturn3search2  
- React chess board options: `react-chessboard` / `chessboard.js`; rules: `chess.js`. citeturn0search22turn0search8turn0search21  
- Solana Wallet Adapter & SIWS. citeturn0search14turn5search6  
- Anchor + escrow examples (Paulx). citeturn0search11turn1search0turn1search3  
- PDAs (docs). citeturn2search0  
- Supabase Realtime (Broadcast/Presence). citeturn3search4  
- Helius webhooks. citeturn1search2  
- web3.storage / Arweave JS. citeturn6search10turn6search1

---

If you want, I can stub the Anchor program accounts + TS SDK and the Next.js match room with `react-chessboard` + Supabase channels so you can click through end-to-end on devnet.
