import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import helmet from 'helmet';
import cors from 'cors';
import path from 'path';
import connectDB from './config/db.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { ensureCsrfToken } from './middleware/csrf.js';
import { errorHandler } from './middleware/errorHandler.js';

const PORT = process.env.PORT || 4000;
const IS_PROD = process.env.APP_ENV === 'production';

await connectDB();

const app = express();
app.set('trust proxy', 1); // needed for req.ip / Secure cookies behind a reverse proxy

// --- security headers (mirrors app/bootstrap.php) ---
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      mediaSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"], // React inline styles; tighten with nonces if you add a CSP-strict build
      scriptSrc: ["'self'"],
      frameAncestors: ["'self'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
    },
  },
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow the client origin to load /uploads
}));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- session (mirrors ipes_sess cookie: HttpOnly, SameSite=Lax, Secure on HTTPS) ---
app.use(session({
  name: 'ipes_sess',
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ipes' }),
  cookie: { httpOnly: true, sameSite: 'lax', secure: IS_PROD, maxAge: 1000 * 60 * 60 * 8 },
}));
app.use(ensureCsrfToken);
app.get('/api/csrf-token', (req, res) => res.json({ csrfToken: req.session.csrf }));

// --- public uploads (post media, instructor photos) — applicant photos are private, served via admin route only ---
app.use('/uploads/posts', express.static(path.resolve('uploads/posts')));
app.use('/uploads/instructors', express.static(path.resolve('uploads/instructors')));

// --- API routes ---
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use(errorHandler);

app.listen(PORT, () => console.log(`[server] IPES API listening on :${PORT}`));

export default app;
