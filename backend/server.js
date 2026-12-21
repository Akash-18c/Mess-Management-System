const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const compression = require('compression');

dotenv.config();

const app = express();

// ── Gzip compression ──
app.use(compression());

// ── Security headers ──
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'blob:'],
      fontSrc: ["'self'", 'data:'],
      connectSrc: ["'self'", 'https://mess-management-system-fwy8.onrender.com'],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// ── Trust Render's proxy ──
app.set('trust proxy', 1);

// ── Rate limiting on auth routes ──
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
  skip: (req) => req.path === '/forgot-password' ? false : false,
});
app.use('/api/auth', authLimiter);

const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://mess-management-system-fwy8.onrender.com',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json());

// ── API Routes ──
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/members', require('./routes/members'));
app.use('/api/admin',   require('./routes/admin'));
app.use('/api/expenses',require('./routes/expenses'));
app.use('/api/meals',   require('./routes/meals'));
app.use('/api/payments',require('./routes/payments'));
app.use('/api/bills',   require('./routes/bills'));
app.use('/api/member',  require('./routes/member'));
app.use('/api/summary', require('./routes/summary'));
app.use('/api/gas',     require('./routes/gas'));
app.use('/api/borrow',  require('./routes/borrow'));
app.use('/api/borrows',  require('./routes/borrows'));
app.use('/api/guests',        require('./routes/guests'));
app.use('/api/notifications', require('./routes/notifications'));

// ── Scheduled Notifications ──
function scheduleAt(hourIST, minuteIST, job) {
  // IST = UTC+5:30, so subtract 5h30m for UTC
  const hourUTC = (hourIST - 5 + 24) % 24;
  const minUTC  = (minuteIST - 30 + 60) % 60;
  const hourAdj = minuteIST < 30 ? hourUTC : (hourUTC + (minuteIST >= 30 && hourIST >= 5 ? 0 : 0));
  // Run every minute, fire when UTC time matches
  setInterval(() => {
    const now = new Date();
    if (now.getUTCHours() === hourUTC && now.getUTCMinutes() === minUTC) job();
  }, 60 * 1000);
}

async function checkLowBalance() {
  try {
    const MonthlySummary = require('./models/MonthlySummary');
    const { sendPushToAll } = require('./utils/notify');
    const now = new Date();
    const summary = await MonthlySummary.findOne({ month: now.getMonth() + 1, year: now.getFullYear(), isOpen: true }).lean();
    if (summary && summary.messBalance < 1500) {
      console.log(`[Scheduler] Low balance alert: ₹${summary.messBalance}`);
      await sendPushToAll({
        title: '⚠️ Mess Fund Low',
        body: `Mess balance is ₹${Math.round(summary.messBalance)} — please contribute soon!`,
        tag: 'fund',
        url: '/',
      });
    }
  } catch (err) { console.error('[Scheduler] checkLowBalance error:', err.message); }
}

async function checkUnpaidMembers() {
  try {
    const now = new Date();
    const day = now.getDate();
    if (day < 5 || day > 7) return; // only 5th, 6th, 7th
    const User = require('./models/User');
    const Payment = require('./models/Payment');
    const PushSubscription = require('./models/PushSubscription');
    const { sendPushToUser } = require('./utils/notify');
    const month = now.getMonth() + 1;
    const year  = now.getFullYear();
    const members = await User.find({ role: 'member', isActive: true }).lean();
    for (const member of members) {
      const paid = await Payment.findOne({ memberId: member._id, month, year }).lean();
      if (!paid) {
        console.log(`[Scheduler] Unpaid reminder → ${member.name}`);
        await sendPushToUser(member._id, {
          title: '🔔 Payment Reminder',
          body: 'Please submit your mess contribution to keep the kitchen running smoothly 🙏',
          tag: 'reminder',
          url: '/member/history',
        });
      }
    }
  } catch (err) { console.error('[Scheduler] checkUnpaidMembers error:', err.message); }
}

// Low balance: 10:00 AM IST and 8:00 PM IST
scheduleAt(10, 0, checkLowBalance);
scheduleAt(20, 0, checkLowBalance);
// Unpaid reminder: 10:00 AM IST and 8:00 PM IST (5th–7th only)
scheduleAt(10, 0, checkUnpaidMembers);
scheduleAt(20, 0, checkUnpaidMembers);

// Auto-delete login logs older than 48 hours — runs every hour
async function purgeOldLoginLogs() {
  try {
    const LoginLog = require('./models/LoginLog');
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);
    const result = await LoginLog.deleteMany({ loginAt: { $lt: cutoff } });
    if (result.deletedCount > 0)
      console.log(`[Scheduler] Purged ${result.deletedCount} login log(s) older than 48h`);
  } catch (err) { console.error('[Scheduler] purgeOldLoginLogs error:', err.message); }
}
purgeOldLoginLogs(); // run once on startup
setInterval(purgeOldLoginLogs, 60 * 60 * 1000); // then every hour


app.get('/health', (req, res) => res.json({ status: 'ok', ts: Date.now() }));

// ── Self-ping every 14 min to prevent Render cold start ──
setInterval(() => {
  const url = process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 5000}`;
  require('https').get(`${url}/health`, () => {}).on('error', () => {});
}, 14 * 60 * 1000);

// ── Serve React build in production ──
const buildPath = path.join(__dirname, '../frontend/build');
app.use(express.static(buildPath, {
  maxAge: '1y',
  etag: true,
  setHeaders: (res, filePath) => {
    // Don't cache index.html so new deploys are picked up immediately
    if (filePath.endsWith('index.html')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  },
}));
app.get('*', (req, res) => {
  res.sendFile(path.join(buildPath, 'index.html'));
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');
    await seedAdmin();
    await seedCategories();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`)).on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ Port ${PORT} is already in use.\n   Run: netstat -ano | findstr :${PORT}  → then: taskkill /PID <pid> /F\n`);
        process.exit(1);
      } else throw err;
    });
  })
  .catch((err) => console.error('MongoDB error:', err));

async function seedAdmin() {
  const User = require('./models/User');
  const bcrypt = require('bcryptjs');
  const existing = await User.findOne({ role: 'admin' });
  if (!existing) {
    const hashed = await bcrypt.hash('Akash@1805x', 10);
    await User.create({
      name: 'Admin (Akash Chakraborty)',
      email: 'akashranaa188@gmail.com',
      password: hashed,
      plainPassword: 'Akash@1805x',
      phone: '9907737323',
      room: 'N/A',
      role: 'admin',
      isActive: true,
      isApproved: true,
      joinDate: new Date(),
    });
    console.log('Admin created: akashranaa188@gmail.com / Akash@1805x');
  } else {
    // Always ensure admin is active, approved, and password is correct
    const match = await bcrypt.compare('Akash@1805x', existing.password);
    const update = { isActive: true, isApproved: true };
    if (!match) {
      update.password = await bcrypt.hash('Akash@1805x', 10);
      update.plainPassword = 'Akash@1805x';
      console.log('Admin password re-synced');
    }
    await User.findByIdAndUpdate(existing._id, update);
    console.log('Admin ready:', existing.email);
  }
}

async function seedCategories() {
  const ExpenseCategory = require('./models/ExpenseCategory');
  const defaults = ['Rice Bag', 'Gas Cylinder', 'Fuel', 'Utensils', 'Maintenance', 'Miscellaneous', 'Internet', 'Water', 'Electricity'];
  for (const name of defaults) {
    await ExpenseCategory.findOneAndUpdate(
      { name },
      { name, type: 'other', isActive: true },
      { upsert: true }
    );
  }
  console.log('Default categories ready');
}
