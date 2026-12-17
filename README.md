# IPES Peshawar — MERN build

This is the IPES Peshawar institute website, converted from the original PHP/MySQL build to
**MongoDB, Express, React (Vite), Node.js**. It is a full scaffold: every page and admin feature
from the original is implemented and wired end-to-end, not just stubbed.

The visual design is unchanged — the original `style.css`, `certificates.css` and images are
reused as-is under `client/public/assets/`, and the React components render the same markup and
class names as the original PHP views.

## What's here

```
server/   Express API, MongoDB models (Mongoose), auth, uploads, the certificate system
client/   React (Vite) app — public site + admin panel, same design as the original
```

## Quick start

### 1. MongoDB
Run MongoDB locally, or use a free Atlas cluster. **Certificate issuing and editing use multi-document
transactions** (to keep a certificate and its number/code registry entries consistent), which
**require MongoDB to run as a replica set** — a plain standalone `mongod` will error on those two
operations only. For local dev, the easiest fix is a one-node replica set:

```bash
mongod --dbpath /path/to/data --replSet rs0
# in another terminal, once it's up:
mongosh --eval "rs.initiate()"
```

MongoDB Atlas clusters are always replica sets, so this is only a concern for local MongoDB.

### 2. Server
```bash
cd server
cp .env.example .env        # edit MONGO_URI, SESSION_SECRET, etc.
npm install
npm run seed                # loads the real IPES courses/instructors/settings
npm run create-admin yourusername   # prompts for a password (12+ chars)
npm run dev                 # http://localhost:4000
```

### 3. Client
```bash
cd client
npm install
npm run dev                 # http://localhost:5173, proxies /api and /uploads to :4000
```

Open http://localhost:5173. The admin panel is at `/admin/login`.

### 4. Tests
```bash
cd server
npm test   # or: node --test tests/certificates.unit.test.js
```
`certificates.unit.test.js` is pure-logic (code normalisation, formatting, validation) and runs
anywhere with no setup — **11/11 passing**, verified during the build. `certificates.integration.test.js`
exercises the full issue/verify/revoke/delete flow against a real in-memory MongoDB replica set via
`mongodb-memory-server`; it needs internet access **once** to download the `mongod` binary (fine on a
normal machine or CI — it just wasn't possible inside the sandbox this was built in, which has a
restricted network allowlist).

## What was verified in the build sandbox

- Every server file passes `node --check` (syntax) and the full module graph imports cleanly
  (catches mismatched imports/exports across all controllers/routes/models).
- `npm install` resolves cleanly for both `server/` and `client/` with **0 audit vulnerabilities**
  (bumped to mongoose 9, connect-mongo 6, vite 8, react-router-dom 7 — all compatible with this code).
- `cd client && npm run build` succeeds — all 58 modules transform with no errors.
- The ported certificate logic (`server/utils/certificates.js`) has an **11/11 passing** unit test
  suite covering six-digit code normalisation (including the "letters never become a valid 6-digit
  code" rule), legacy 28-character code handling, certificate-number formatting, and validation.
- What could **not** be run in this sandbox: a live MongoDB connection (no `mongod` binary available
  and MongoDB's download CDN isn't in the sandbox's network allowlist) — so the full issue → verify →
  revoke → delete flow is written and unit-tested at the logic level, but run the
  `certificates.integration.test.js` suite yourself once to confirm the live-DB path end-to-end.

## Mapping from the PHP build

| PHP | MERN |
|---|---|
| `app/certificates.php` | `server/utils/certificates.js` (ported function-for-function) |
| `app/helpers.php` | `server/utils/helpers.js` |
| `app/security.php` (CSRF, rate limiting) | `server/middleware/csrf.js`, `server/middleware/rateLimit.js` |
| `app/upload.php` | `server/middleware/upload.js` (Multer) |
| MySQL tables (`database/schema.sql`) | Mongoose models in `server/models/` |
| `database/seed.sql` | `server/seed/seed.js` |
| `public/*.php` (public pages) | `client/src/pages/*.jsx` |
| `public/admin/*.php` | `client/src/pages/admin/*.jsx` |
| `app/views/header.php` / `footer.php` | `client/src/components/Header.jsx` / `Footer.jsx` |
| `app/views/admin.php` | `client/src/components/AdminLayout.jsx` |
| Session-based admin auth | `express-session` + `connect-mongo`, same cookie name/flags |
| MySQL transactions (certificate issuing) | Mongoose/MongoDB transactions (needs a replica set — see above) |

## Known simplifications vs. the PHP version

These were deliberate scope calls for a first scaffold — flagged here so you know what to revisit:

- **Double-submit protection on the admission form**: the PHP version used a one-time session token
  (`_once`) so a reload/back-button couldn't insert a duplicate application. The MERN version relies
  on the 8-per-hour rate limit and the honeypot field but doesn't yet re-implement the one-time token.
- **Certificate search**: the admin certificate search matches student name, certificate number, and
  an *exact* verification code (not the PHP version's partial/prefix code matching).
- **Post body / course details fields** are rendered via `dangerouslySetInnerHTML` (the PHP version
  stored and rendered similarly-trusted admin-authored HTML). Since only admins write this content,
  risk is limited, but consider a sanitizer (e.g. DOMPurify) before going live.
- **CSP `styleSrc`** allows `'unsafe-inline'` to keep things simple for now; tightening this to use
  nonces is straightforward if needed later.

## Default account / data

`npm run seed` loads the real IPES content (categories, courses, Syed Shahab Ud Din, Dr. Inam Ullah,
contact details, hours). It creates **no admin account** — run `npm run create-admin <username>`
separately and choose your own password.
