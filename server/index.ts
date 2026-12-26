import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import config from './config';
import { getDb, initDb, isCloudflareWorker } from './db/connection';
import authRouter from './routes/auth.routes';
import studentRouter from './routes/student.routes';
import facultyRouter from './routes/faculty.routes';
import doubtRouter from './routes/doubt.routes';
import hodRouter from './routes/hod.routes';
import adminRouter from './routes/admin.routes';
import admissionsRouter from './routes/admissions.routes';
import timetableRouter from './routes/timetable.routes';
import financeRouter from './routes/finance.routes';
import certificatesRouter from './routes/certificates.routes';
import campusServicesRouter from './routes/campusServices.routes';
import placementRouter from './routes/placement.routes';
import obeRouter, { initObeTables } from './routes/obe.routes';
import examCryptoRouter, { initExamCryptoTables } from './routes/examCrypto.routes';
import sentinelWorkloadRouter, { initSentinelWorkloadTables } from './routes/sentinelWorkload.routes';
import welfareVoucherRouter, { initWelfareTables } from './routes/welfareVoucher.routes';
import aiRouter from './routes/ai.routes';
import testManagementRouter from './routes/testManagement.routes';
import studyHubRouter from './routes/studyHub.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically (guarded for serverless/Worker runtimes)
const uploadsDir = path.resolve(process.cwd(), 'uploads');
try {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));
} catch {
  // Read-only filesystem in Worker runtime
}

export function initAllTables(): void {
  initDb();
  initObeTables();
  initExamCryptoTables();
  initSentinelWorkloadTables();
  initWelfareTables();
}

// Ensure DB is initialized when running in Node (deferred in Cloudflare Workers)
if (!isCloudflareWorker()) {
  try {
    initAllTables();
  } catch (err: any) {
    console.warn('[SERVER INIT DB WARNING]', err.message || err);
  }
}

// Root API status endpoint when running as standalone Worker/API without static bundle
if (isCloudflareWorker()) {
  app.get('/', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'academia-x-api',
      runtime: 'cloudflare-workers-durable-object',
      healthEndpoint: '/api/health',
      docs: 'See /api/health for database diagnostics or open the AcademiaX frontend URL.',
      timestamp: new Date().toISOString(),
    });
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  try {
    const db = getDb();
    const tableCount = db
      .prepare("SELECT count(*) as count FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
      .get() as { count: number };

    res.json({
      status: 'ok',
      service: 'academia-x-api',
      timestamp: new Date().toISOString(),
      database: {
        connected: true,
        tablesCount: tableCount.count,
        mode: 'WAL',
      },
    });
  } catch (error: any) {
    res.status(500).json({
      status: 'error',
      error: error.message || 'Database connection error',
    });
  }
});

// Roles preview endpoint (seeded users for fast inspection)
app.get('/api/roles-preview', (req, res) => {
  try {
    const db = getDb();
    const users = db
      .prepare('SELECT id, email, enrollment_id, full_name, role, department, semester, section, is_active FROM users')
      .all();
    res.json({ users });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/students', studentRouter);
app.use('/api/faculty', facultyRouter);
app.use('/api/doubts', doubtRouter);
app.use('/api/hod', hodRouter);
app.use('/api/admin', adminRouter);
app.use('/api/admissions', admissionsRouter);
app.use('/api/timetable', timetableRouter);
app.use('/api/finance', financeRouter);
app.use('/api/certificates', certificatesRouter);
app.use('/api/campus-services', campusServicesRouter);
app.use('/api/placement', placementRouter);
app.use('/api/obe', obeRouter);
app.use('/api/pathway', obeRouter);
app.use('/api/exam', examCryptoRouter);
app.use('/api/exam-crypto', examCryptoRouter);
app.use('/api/sentinel', sentinelWorkloadRouter);
app.use('/api/workload', sentinelWorkloadRouter);
app.use('/api/welfare', welfareVoucherRouter);
app.use('/api/ai', aiRouter);
app.use('/api/tests', testManagementRouter);
app.use('/api/study', studyHubRouter);

// Central Error Handler for API routes
app.use(errorHandler);

// Serve frontend static assets if dist exists (Node runtime only)
if (!isCloudflareWorker() && typeof __dirname !== 'undefined') {
  const distPath = path.resolve(__dirname, '../../dist');
  const altDistPath = path.resolve(__dirname, '../dist');
  const finalDistPath = fs.existsSync(distPath) ? distPath : (fs.existsSync(altDistPath) ? altDistPath : null);

  if (finalDistPath) {
    app.use(express.static(finalDistPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      res.sendFile(path.join(finalDistPath, 'index.html'));
    });
  }
}

let server: any = null;

if (!isCloudflareWorker() && process.env.NODE_ENV !== 'test' && typeof require !== 'undefined' && require.main === module) {
  server = app.listen(config.port, () => {
    console.log(`[AcademiaX Server] Listening on http://localhost:${config.port}`);
  });
}

export { app, server };
export default app;
