(globalThis as any).__IS_CF_WORKER__ = true;

import { PassThrough } from 'node:stream';
import { EventEmitter } from 'node:events';
import { DurableObject } from 'cloudflare:workers';
import app from './index';
import config from './config';
import { initDb, setExternalDb } from './db/connection';
import { createDurableObjectSqliteAdapter } from './db/workerSqliteAdapter';
import { seedWorkerIfEmpty } from './db/workerSeed';
import { initObeTables } from './routes/obe.routes';
import { initExamCryptoTables } from './routes/examCrypto.routes';
import { initSentinelWorkloadTables } from './routes/sentinelWorkload.routes';
import { initWelfareTables } from './routes/welfareVoucher.routes';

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

async function dispatchToExpress(expressApp: any, request: Request): Promise<Response> {
  const url = new URL(request.url);
  const reqHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    reqHeaders[key.toLowerCase()] = value;
  });

  const bodyBuf =
    request.method !== 'GET' && request.method !== 'HEAD'
      ? Buffer.from(await request.arrayBuffer())
      : Buffer.alloc(0);

  if (bodyBuf.length > 0 && !reqHeaders['content-length']) {
    reqHeaders['content-length'] = String(bodyBuf.length);
  }

  const reqStream: any = new PassThrough();
  reqStream.method = request.method;
  reqStream.url = url.pathname + url.search;
  reqStream.originalUrl = url.pathname + url.search;
  reqStream.headers = reqHeaders;
  reqStream.httpVersion = '1.1';
  reqStream.socket = { remoteAddress: reqHeaders['cf-connecting-ip'] || '127.0.0.1' };
  reqStream.connection = reqStream.socket;

  if (bodyBuf.length > 0) {
    reqStream.end(bodyBuf);
  } else {
    reqStream.end();
  }

  return await new Promise<Response>((resolve) => {
    const res: any = new EventEmitter();
    res.statusCode = 200;
    res.statusMessage = 'OK';
    res.headersSent = false;
    res.locals = {};
    const headerMap = new Map<string, string | string[]>();
    const chunks: Buffer[] = [];
    let resolved = false;

    const finalize = () => {
      if (resolved) return;
      resolved = true;
      res.headersSent = true;
      const outHeaders = new Headers();
      for (const [k, v] of headerMap.entries()) {
        if (Array.isArray(v)) {
          for (const item of v) outHeaders.append(k, String(item));
        } else {
          outHeaders.set(k, String(v));
        }
      }
      if (!outHeaders.has('Access-Control-Allow-Origin')) {
        outHeaders.set('Access-Control-Allow-Origin', '*');
      }
      const totalBody = chunks.length > 0 ? Buffer.concat(chunks) : null;
      const noBodyStatus = res.statusCode === 204 || res.statusCode === 304;
      resolve(
        new Response(noBodyStatus ? null : totalBody, {
          status: res.statusCode,
          statusText: res.statusMessage,
          headers: outHeaders,
        })
      );
    };

    res.setHeader = (name: string, value: string | string[]) => {
      headerMap.set(name.toLowerCase(), value);
      return res;
    };
    res.getHeader = (name: string) => headerMap.get(name.toLowerCase());
    res.getHeaders = () => Object.fromEntries(headerMap.entries());
    res.hasHeader = (name: string) => headerMap.has(name.toLowerCase());
    res.removeHeader = (name: string) => {
      headerMap.delete(name.toLowerCase());
    };
    res.writeHead = (status: number, reasonOrHeaders?: any, maybeHeaders?: any) => {
      res.statusCode = status;
      const hdrs = typeof reasonOrHeaders === 'object' ? reasonOrHeaders : maybeHeaders;
      if (hdrs && typeof hdrs === 'object') {
        for (const [k, v] of Object.entries(hdrs)) {
          headerMap.set(k.toLowerCase(), v as any);
        }
      }
      res.headersSent = true;
      return res;
    };
    res.write = (chunk: any, encoding?: any) => {
      if (chunk !== undefined && chunk !== null) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, typeof encoding === 'string' ? (encoding as any) : 'utf8'));
      }
      return true;
    };
    res.end = (chunk?: any, encoding?: any) => {
      if (chunk !== undefined && chunk !== null && typeof chunk !== 'function') {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, typeof encoding === 'string' ? (encoding as any) : 'utf8'));
      }
      res.emit('finish');
      finalize();
      return res;
    };
    res.flushHeaders = () => {};

    expressApp(reqStream, res, () => {
      if (!resolved) {
        res.statusCode = 404;
        chunks.push(Buffer.from(JSON.stringify({ error: 'Not Found' })));
        headerMap.set('content-type', 'application/json');
        finalize();
      }
    });
  });
}

export class AcademiaXRuntime extends DurableObject<WorkerEnv> {
  private initialized = false;

  private ensureReady(): void {
    syncWorkerSecrets(this.env);
    if (!this.initialized) {
      const adapter = createDurableObjectSqliteAdapter(this.ctx.storage.sql, this.ctx.storage);
      setExternalDb(adapter);
      initDb();
      seedWorkerIfEmpty();
      for (const initFn of [initObeTables, initExamCryptoTables, initSentinelWorkloadTables, initWelfareTables]) {
        try {
          initFn();
        } catch (err: any) {
          console.warn('[Worker Init Seed Warning]', err?.message || err);
        }
      }
      this.initialized = true;
    }
  }

  async fetch(request: Request): Promise<Response> {
    try {
      this.ensureReady();
      return await dispatchToExpress(app, request);
    } catch (err: any) {
      return new Response(
        JSON.stringify({
          error: err?.message || String(err),
          stack: err?.stack || '',
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      );
    }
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
    try {
      const id = env.ACADEMIA_DB_DO.idFromName('global-academia-x-db');
      const stub = env.ACADEMIA_DB_DO.get(id);
      return await stub.fetch(request);
    } catch (err: any) {
      return new Response(
        JSON.stringify({
          error: err?.message || String(err),
          stack: err?.stack || '',
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      );
    }
  },
};
