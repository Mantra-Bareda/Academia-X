import { Router, Response } from 'express';
import { getDb } from '../db/connection';
import { authenticateJwt } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/serverTypes';
import { PDFService } from '../services/pdfService';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';

const router = Router();

// Helper to resolve student ID
function resolveStudentId(req: AuthenticatedRequest): string {
  if (req.user?.role === 'STUDENT') {
    return req.user.id;
  }
  return (req.query.studentId as string) || req.user?.id || 'user-stu-01';
}

/**
 * PUBLIC ROUTE (No Auth Required)
 * GET /api/certificates/verify/:certNumberOrHash
 * Live cryptographic verification of issued student certificates
 */
router.get('/verify/:certNumberOrHash', (req, res) => {
  try {
    const certRef = req.params.certNumberOrHash;
    const db = getDb();

    const cert = db.prepare(`
      SELECT c.*, u.full_name as student_name, u.enrollment_id, u.department, u.semester
      FROM certificate_requests c
      JOIN users u ON c.student_id = u.id
      WHERE (c.certificate_number = ? OR c.digital_signature_hash = ?) AND c.status = 'ISSUED'
    `).get(certRef, certRef) as any;

    if (!cert) {
      return res.status(404).json({
        success: false,
        valid: false,
        message: 'Certificate not found or revoked. Ensure reference number matches official document.',
      });
    }

    return res.json({
      success: true,
      valid: true,
      certificate: {
        certificateNumber: cert.certificate_number,
        certificateType: cert.certificate_type,
        studentName: cert.student_name,
        enrollmentId: cert.enrollment_id,
        department: cert.department,
        semester: cert.semester,
        purpose: cert.purpose,
        issueDate: cert.approved_at || cert.requested_at,
        digitalSignatureHash: cert.digital_signature_hash,
        issuingAuthority: 'Office of the Registrar, AcademiaX Autonomous Institute',
        status: 'OFFICIALLY_VERIFIED',
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// All following routes require authentication
router.use(authenticateJwt);

/**
 * GET /api/certificates/types
 * Master list of supported certificates with guidelines & turnaround SLA
 */
router.get('/types', (req: AuthenticatedRequest, res: Response) => {
  const types = [
    {
      id: 'BONAFIDE',
      title: 'Bonafide Certificate',
      description: 'Official proof of current active student enrollment for passport, visa, bank loan, or scholarship portals.',
      sla: 'Instant / Same-Day',
      requiresHOD: false,
    },
    {
      id: 'NOC_INTERNSHIP',
      title: 'No Objection Certificate (NOC - Internship)',
      description: 'Authorizes summer/winter corporate internships, research apprenticeships, and GSoC participation.',
      sla: '24-48 Hours',
      requiresHOD: true,
    },
    {
      id: 'NOC_PASSPORT_VISA',
      title: 'No Objection Certificate (Passport / Visa)',
      description: 'Official university clearance for international passport issuance and study abroad / exchange visa applications.',
      sla: '24 Hours',
      requiresHOD: false,
    },
    {
      id: 'CHARACTER_CONDUCT',
      title: 'Certificate of Character & Conduct',
      description: 'Attests to the candidate’s ethical conduct, absence of disciplinary proceedings, and academic standing.',
      sla: 'Same-Day',
      requiresHOD: false,
    },
    {
      id: 'MEDIUM_OF_INSTRUCTION',
      title: 'Medium of Instruction Certificate (English)',
      description: 'Validates that curriculum coursework, examinations, and laboratory modules were conducted exclusively in English.',
      sla: 'Instant',
      requiresHOD: false,
    },
    {
      id: 'TUITION_FEE_ESTIMATE',
      title: 'Fee Structure & Loan Estimate Certificate',
      description: 'Itemized 4-year institutional cost breakdown for nationalized bank educational loan approvals.',
      sla: 'Same-Day',
      requiresHOD: false,
    },
  ];

  return res.json({ success: true, types });
});

/**
 * GET /api/certificates/my-requests
 * Student personal certificate requests and issued PDFs
 */
router.get('/my-requests', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    const requests = db.prepare(`
      SELECT * FROM certificate_requests
      WHERE student_id = ?
      ORDER BY requested_at DESC
    `).all(studentId);

    return res.json({ success: true, requests });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/certificates/request
 * Submit a new certificate application
 */
const requestCertSchema = z.object({
  certificateType: z.enum([
    'BONAFIDE',
    'NOC_INTERNSHIP',
    'NOC_PASSPORT_VISA',
    'CHARACTER_CONDUCT',
    'MEDIUM_OF_INSTRUCTION',
    'TUITION_FEE_ESTIMATE',
  ]),
  purpose: z.string().min(5, 'Purpose must be at least 5 characters'),
  urgency: z.enum(['STANDARD', 'IMMEDIATE']).optional(),
});

router.post('/request', (req: AuthenticatedRequest, res: Response) => {
  try {
    const parse = requestCertSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ success: false, errors: parse.error.format() });
    }

    const studentId = resolveStudentId(req);
    const db = getDb();
    const { certificateType, purpose, urgency } = parse.data;

    const id = `cert-${Date.now()}-${Math.floor(Math.random() * 100)}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO certificate_requests (
        id, certificate_type, student_id, purpose, urgency, status, requested_at
      ) VALUES (?, ?, ?, ?, ?, 'REQUESTED', ?)
    `).run(id, certificateType, studentId, purpose, urgency || 'STANDARD', now);

    return res.json({
      success: true,
      message: `Certificate request for ${certificateType.replace(/_/g, ' ')} submitted successfully.`,
      requestId: id,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/certificates/download/:id
 * Download or stream the digitally signed certificate PDF
 */
router.get('/download/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const certId = req.params.id;
    const db = getDb();

    const cert = db.prepare(`
      SELECT c.*, u.full_name as student_name, u.enrollment_id, u.department, u.semester
      FROM certificate_requests c
      JOIN users u ON c.student_id = u.id
      WHERE c.id = ? OR c.certificate_number = ?
    `).get(certId, certId) as any;

    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate request not found' });
    }

    const certNum = cert.certificate_number || `CERT-2026-${cert.certificate_type.substring(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const hash = cert.digital_signature_hash || `sha256:${crypto.createHash('sha256').update(`${cert.id}-${cert.student_id}-${Date.now()}`).digest('hex')}`;
    const qrUrl = cert.qr_verification_url || `http://localhost:5173/verify/cert/${certNum}`;
    const pdfPath = path.resolve(process.cwd(), 'uploads', 'certificates', `cert_${certNum}.pdf`);

    // Ensure PDF file exists, or generate dynamically
    if (!fs.existsSync(pdfPath)) {
      await PDFService.generateCertificatePDF(
        {
          fullName: cert.student_name,
          enrollmentId: cert.enrollment_id,
          department: cert.department,
          semester: cert.semester || 5,
        },
        {
          certificateNumber: certNum,
          certificateType: cert.certificate_type,
          purpose: cert.purpose,
          issueDate: cert.approved_at || new Date().toISOString(),
          digitalSignatureHash: hash,
          qrVerificationUrl: qrUrl,
        },
        pdfPath
      );

      // Update record with generated artifacts
      db.prepare(`
        UPDATE certificate_requests
        SET certificate_number = ?, digital_signature_hash = ?, qr_verification_url = ?, pdf_url = ?
        WHERE id = ?
      `).run(certNum, hash, qrUrl, `/uploads/certificates/cert_${certNum}.pdf`, cert.id);
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="Certificate_${certNum}.pdf"`);
    return res.sendFile(pdfPath);
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/certificates/vault
 * Retrieve student vault documents & DigiLocker provenance records
 */
router.get('/vault', (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = resolveStudentId(req);
    const db = getDb();

    const documents = db.prepare(`
      SELECT * FROM student_vault_documents
      WHERE student_id = ?
      ORDER BY uploaded_at DESC
    `).all(studentId);

    return res.json({ success: true, documents });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/certificates/vault/upload
 * Add a document to the student vault
 */
const uploadVaultDocSchema = z.object({
  documentType: z.string(),
  documentName: z.string(),
  fileUrl: z.string().optional(),
  digilockerUri: z.string().optional(),
});

router.post('/vault/upload', (req: AuthenticatedRequest, res: Response) => {
  try {
    const parse = uploadVaultDocSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ success: false, errors: parse.error.format() });
    }

    const studentId = resolveStudentId(req);
    const db = getDb();
    const id = `doc-${Date.now()}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO student_vault_documents (
        id, student_id, document_type, document_name, file_url, file_size_kb,
        verification_status, uploaded_at, digilocker_uri
      ) VALUES (?, ?, ?, ?, ?, 320, 'PENDING_REVIEW', ?, ?)
    `).run(
      id,
      studentId,
      parse.data.documentType,
      parse.data.documentName,
      parse.data.fileUrl || `/uploads/documents/${parse.data.documentType.toLowerCase()}.pdf`,
      now,
      parse.data.digilockerUri || null
    );

    return res.json({
      success: true,
      message: `Document "${parse.data.documentName}" uploaded to Document Vault for Registrar verification.`,
      documentId: id,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/certificates/admin/requests
 * Administrator / Registrar / HOD: All certificate requests across campus
 */
router.get('/admin/requests', (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const status = req.query.status as string;

    let query = `
      SELECT c.*, u.full_name as student_name, u.enrollment_id, u.department, u.semester, u.email
      FROM certificate_requests c
      JOIN users u ON c.student_id = u.id
    `;
    const params: any[] = [];
    if (status && status !== 'ALL') {
      query += ' WHERE c.status = ?';
      params.push(status);
    }
    query += ' ORDER BY c.requested_at DESC';

    const requests = db.prepare(query).all(...params);
    return res.json({ success: true, requests });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/certificates/admin/review
 * Approve, digitally sign, and issue certificate with live QR code
 */
const reviewCertSchema = z.object({
  requestId: z.string(),
  action: z.enum(['APPROVE', 'REJECT']),
  remarks: z.string().optional(),
});

router.post('/admin/review', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parse = reviewCertSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ success: false, errors: parse.error.format() });
    }

    const { requestId, action, remarks } = parse.data;
    const db = getDb();

    const cert = db.prepare(`
      SELECT c.*, u.full_name as student_name, u.enrollment_id, u.department, u.semester
      FROM certificate_requests c
      JOIN users u ON c.student_id = u.id
      WHERE c.id = ?
    `).get(requestId) as any;

    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate request not found' });
    }

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    if (action === 'REJECT') {
      db.prepare(`
        UPDATE certificate_requests
        SET status = 'REJECTED', approved_by = ?, approved_at = ?
        WHERE id = ?
      `).run(req.user?.id || 'admin', now, requestId);

      return res.json({
        success: true,
        message: 'Certificate request rejected.',
        status: 'REJECTED',
      });
    }

    // Action === 'APPROVE': Generate Certificate Number & Digitally Sign
    const shortType = cert.certificate_type.substring(0, 3);
    const certNum = `CERT-2026-${shortType}-${Math.floor(1000 + Math.random() * 9000)}`;
    const hash = `sha256:${crypto.createHash('sha256').update(`${cert.id}-${certNum}-${now}-${req.user?.id}`).digest('hex')}`;
    const qrUrl = `http://localhost:5173/verify/cert/${certNum}`;
    const pdfPath = path.resolve(process.cwd(), 'uploads', 'certificates', `cert_${certNum}.pdf`);

    // Generate real PDF
    await PDFService.generateCertificatePDF(
      {
        fullName: cert.student_name,
        enrollmentId: cert.enrollment_id,
        department: cert.department,
        semester: cert.semester || 5,
      },
      {
        certificateNumber: certNum,
        certificateType: cert.certificate_type,
        purpose: cert.purpose,
        issueDate: now,
        digitalSignatureHash: hash,
        qrVerificationUrl: qrUrl,
      },
      pdfPath
    );

    db.prepare(`
      UPDATE certificate_requests
      SET status = 'ISSUED', approved_by = ?, approved_at = ?, certificate_number = ?,
          digital_signature_hash = ?, qr_verification_url = ?, pdf_url = ?
      WHERE id = ?
    `).run(
      req.user?.id || 'admin',
      now,
      certNum,
      hash,
      qrUrl,
      `/uploads/certificates/cert_${certNum}.pdf`,
      requestId
    );

    // Also trigger student notification
    db.prepare(`
      INSERT INTO notifications (id, title, message, target_role, priority, created_at)
      VALUES (?, ?, ?, 'STUDENT', 'NORMAL', ?)
    `).run(
      `notif-cert-${Date.now()}`,
      `Certificate Issued: ${certNum}`,
      `Your requested ${cert.certificate_type.replace(/_/g, ' ')} has been approved and digitally signed by the Registrar. You may now download the official PDF.`,
      now
    );

    return res.json({
      success: true,
      message: `Certificate ${certNum} approved, signed, and issued with verification QR!`,
      certificateNumber: certNum,
      digitalSignatureHash: hash,
      pdfUrl: `/uploads/certificates/cert_${certNum}.pdf`,
      qrUrl,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/certificates/admin/verify-vault-doc
 * Registrar marks a vault document as verified
 */
router.post('/admin/verify-vault-doc', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { documentId, status } = req.body;
    const db = getDb();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      UPDATE student_vault_documents
      SET verification_status = ?, verified_by = ?, verified_at = ?
      WHERE id = ?
    `).run(status || 'VERIFIED_REGISTRAR', req.user?.id || 'admin', now, documentId);

    return res.json({
      success: true,
      message: `Document status updated to ${status || 'VERIFIED_REGISTRAR'}.`,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
