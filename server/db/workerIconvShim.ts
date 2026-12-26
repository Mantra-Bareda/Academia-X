/**
 * Lightweight UTF-8/ASCII/Latin1 iconv-lite shim for Cloudflare Workers.
 * Avoids iconv-lite's CJS require('./streams')(iconv) bundle error under Wrangler esbuild.
 */
const SUPPORTED = new Set(['utf8', 'utf-8', 'ascii', 'latin1', 'iso-8859-1', 'binary']);

export function encodingExists(encoding: string): boolean {
  return SUPPORTED.has(String(encoding || 'utf-8').toLowerCase());
}

export function decode(buf: Uint8Array | Buffer, encoding = 'utf-8'): string {
  const enc = String(encoding || 'utf-8').toLowerCase();
  if (enc === 'latin1' || enc === 'iso-8859-1' || enc === 'binary') {
    return Buffer.from(buf).toString('latin1');
  }
  return new TextDecoder('utf-8').decode(buf);
}

export function encode(str: string, encoding = 'utf-8'): Buffer {
  const enc = String(encoding || 'utf-8').toLowerCase();
  if (enc === 'latin1' || enc === 'iso-8859-1' || enc === 'binary') {
    return Buffer.from(str, 'latin1');
  }
  return Buffer.from(str, 'utf8');
}

export function getDecoder(encoding = 'utf-8') {
  const td = new TextDecoder(encoding === 'latin1' || encoding === 'iso-8859-1' ? 'iso-8859-1' : 'utf-8');
  return {
    write(buf: Uint8Array) {
      return td.decode(buf, { stream: true });
    },
    end() {
      return td.decode();
    },
  };
}

export function getEncoder(encoding = 'utf-8') {
  return {
    write(str: string) {
      return encode(str, encoding);
    },
    end() {
      return undefined;
    },
  };
}

export default {
  encodingExists,
  decode,
  encode,
  getDecoder,
  getEncoder,
};
