(globalThis as any).__IS_CF_WORKER__ = true;

import http from 'node:http';
import { DurableObject } from 'cloudflare:workers';
import { httpServerHandler } from 'cloudflare:node';
import app, { initAllTables } from './index';
import config from './config';
import { setExternalDb } from './db/connection';
import { createDurableObjectSqliteAdapter } from './db/workerSqliteAdapter';
import { seedWorkerIfEmpty } from './db/workerSeed';

export interface WorkerEnv {
  ACADEMIA_DB_DO: DurableObjectNamespace<AcademiaXRuntime>;
  JWT_SECRET?: string;
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  GROQ_API?: string;
  GROQ_API_KEY?: string;
  GROQ_BASE_URL?: string;
  TELEGRAM_BOT_TOKEN?: string;
  STRIPE_SECRET_KEY?: string;
  DATABASE_URL?: string;
}

function syncWorkerSecrets(env: WorkerEnv): void {
  if (env.JWT_SECRET) {
    process.env.JWT_SECRET = env.JWT_SECRET;
    config.jwtSecret = env.JWT_SECRET;
  }
  if (env.OPENAI_API_KEY) {
    process.env.OPENAI_API_KEY = env.OPENAI_API_KEY;
    config.openaiApiKey = env.OPENAI_API_KEY;
  }
  if (env.OPENAI_BASE_URL) {
    const clean = env.OPENAI_BASE_URL.replace(/\/+$/, '');
    process.env.OPENAI_BASE_URL = clean;
    config.openaiBaseUrl = clean;
  }
  const groqKey = env.GROQ_API || env.GROQ_API_KEY;
  if (groqKey) {
    process.env.GROQ_API = groqKey;
    config.groqApiKey = groqKey;
  }
  if (env.GROQ_BASE_URL) {
    const clean = env.GROQ_BASE_URL.replace(/\/+$/, '');
    process.env.GROQ_BASE_URL = clean;
    config.groqBaseUrl = clean;
  }
  if (env.TELEGRAM_BOT_TOKEN) {
    process.env.TELEGRAM_BOT_TOKEN = env.TELEGRAM_BOT_TOKEN;
    config.telegramBotToken = env.TELEGRAM_BOT_TOKEN;
  }
  if (env.STRIPE_SECRET_KEY) {
    process.env.STRIPE_SECRET_KEY = env.STRIPE_SECRET_KEY;
    config.stripeSecretKey = env.STRIPE_SECRET_KEY;
  }
}

export class AcademiaXRuntime extends DurableObject<WorkerEnv> {
  private initialized = false;
  private handler: any = null;

  private ensureReady(): void {
    syncWorkerSecrets(this.env);
    if (!this.initialized) {
      const adapter = createDurableObjectSqliteAdapter(this.ctx.storage.sql, this.ctx.storage);
      setExternalDb(adapter);
      initAllTables();
      seedWorkerIfEmpty();
      const nodeServer = http.createServer(app as any);
      this.handler = httpServerHandler(nodeServer);
      this.initialized = true;
    }
  }

  async fetch(request: Request): Promise<Response> {
    this.ensureReady();
    return this.handler(request);
  }
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
      });
    }
    const id = env.ACADEMIA_DB_DO.idFromName('global-academia-x-db');
    const stub = env.ACADEMIA_DB_DO.get(id);
    return stub.fetch(request);
  },
};
