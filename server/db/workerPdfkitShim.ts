import { EventEmitter } from 'node:events';

/**
 * Pure-JS valid PDF-1.4 generator shim for Cloudflare Workers.
 * Implements PDFKit's chainable API without disk reads (.afm/.icc) or import.meta.url.
 */
function escapePdfText(text: string): string {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function buildMinimalPdfBuffer(lines: string[]): Buffer {
  const safeLines = lines.length > 0 ? lines : ['AcademiaX Official Document'];
  let streamContent = 'BT\n/F1 11 Tf\n50 760 Td\n15 TL\n';
  for (const line of safeLines.slice(0, 48)) {
    streamContent += `(${escapePdfText(line)}) Tj T*\n`;
  }
  streamContent += 'ET\n';

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}endstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

export default class WorkerPDFDocument extends EventEmitter {
  private lines: string[] = [];
  private pipedTargets: any[] = [];
  public page = { width: 595, height: 842, margins: { top: 40, bottom: 40, left: 40, right: 40 } };
  public y = 50;
  public x = 50;

  constructor(_options?: any) {
    super();
  }

  pipe(dest: any) {
    this.pipedTargets.push(dest);
    return dest;
  }

  rect() { return this; }
  roundedRect() { return this; }
  moveTo() { return this; }
  lineTo() { return this; }
  lineWidth() { return this; }
  fill() { return this; }
  stroke() { return this; }
  fillAndStroke() { return this; }
  fillColor() { return this; }
  strokeColor() { return this; }
  fontSize() { return this; }
  font() { return this; }
  image() { return this; }
  moveDown() { this.y += 14; return this; }
  addPage() { this.y = 50; return this; }
  widthOfString(s: string) { return String(s || '').length * 6; }
  heightOfString() { return 14; }

  text(content: string, _x?: any, _y?: any, _opts?: any) {
    if (content !== undefined && content !== null) {
      const split = String(content).split(/\r?\n/);
      for (const s of split) {
        if (s.trim()) this.lines.push(s.trim().slice(0, 95));
      }
    }
    this.y += 14;
    return this;
  }

  end() {
    const buf = buildMinimalPdfBuffer(this.lines);
    this.emit('data', buf);
    this.emit('end');
    for (const target of this.pipedTargets) {
      try {
        if (typeof target.write === 'function') target.write(buf);
        if (typeof target.end === 'function') target.end();
      } catch {
        // Ignore stream pipe errors in serverless
      }
    }
  }
}
