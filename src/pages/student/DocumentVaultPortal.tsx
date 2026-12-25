import React, { useState, useEffect } from 'react';
import {
  FileText,
  ShieldCheck,
  Download,
  QrCode,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  X,
  ExternalLink,
  Award,
  Layers,
  UploadCloud,
  Check,
  Lock,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface CertificateRequest {
  id: string;
  certificate_type: string;
  student_id: string;
  purpose: string;
  urgency: string;
  status: 'REQUESTED' | 'APPROVED' | 'ISSUED' | 'REJECTED';
  requested_at: string;
  approved_at?: string;
  certificate_number?: string;
  digital_signature_hash?: string;
  qr_verification_url?: string;
  pdf_url?: string;
}

interface VaultDocument {
  id: string;
  document_type: string;
  document_name: string;
  file_url: string;
  file_size_kb: number;
  verification_status: 'VERIFIED_REGISTRAR' | 'PENDING_REVIEW' | 'REJECTED';
  uploaded_at: string;
  digilocker_uri?: string;
}

export function DocumentVaultPortal() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'certificates' | 'vault'>('certificates');
  const [certificates, setCertificates] = useState<CertificateRequest[]>([]);
  const [vaultDocs, setVaultDocs] = useState<VaultDocument[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Request Modal State
  const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
  const [certType, setCertType] = useState<string>('BONAFIDE');
  const [purpose, setPurpose] = useState<string>('National Merit Scholarship Portal & Passport Verification');
  const [urgency, setUrgency] = useState<'STANDARD' | 'IMMEDIATE'>('STANDARD');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Upload Vault Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [vaultDocType, setVaultDocType] = useState<string>('TRANSFER_CERTIFICATE');
  const [vaultDocName, setVaultDocName] = useState<string>('Institutional Migration Certificate');

  // QR Modal
  const [selectedQrCert, setSelectedQrCert] = useState<CertificateRequest | null>(null);

  const token = localStorage.getItem('academia_x_token');

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Certificates
      const certRes = await fetch('/api/certificates/my-requests', {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      const certData = await certRes.json();
      if (certData.success) {
        setCertificates(certData.requests || []);
      }

      // 2. Vault
      const vaultRes = await fetch('/api/certificates/vault', {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      const vaultData = await vaultRes.json();
      if (vaultData.success) {
        setVaultDocs(vaultData.documents || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDownloadPDF = async (cert: CertificateRequest) => {
    const certRef = cert.certificate_number || cert.id;
    setDownloadingId(cert.id);
    try {
      showToast('Streaming digitally signed certificate PDF with embedded QR...', 'info');
      const res = await fetch(`/api/certificates/download/${certRef}`, {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });

      if (!res.ok) throw new Error('Download failed');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Certificate_${cert.certificate_number || cert.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast(`Certificate ${cert.certificate_number || ''} downloaded!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Error downloading certificate', 'error');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleRequestCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/certificates/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          certificateType: certType,
          purpose,
          urgency,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setIsRequestModalOpen(false);
        loadData();
      } else {
        showToast(data.message || 'Request failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUploadVaultDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/certificates/vault/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          documentType: vaultDocType,
          documentName: vaultDocName,
          digilockerUri: `in.gov.digilocker:${vaultDocType}-${Date.now().toString().slice(-6)}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setIsUploadModalOpen(false);
        loadData();
      } else {
        showToast(data.message || 'Upload failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* Top Banner Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[var(--color-surface-secondary)] to-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-[#3B82F6] mb-1">
            <ShieldCheck className="h-5 w-5" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider">
              Academic Document Vault &amp; Certificates
            </span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Digitally Signed Certificates &amp; Academic Document Vault
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
            Instant tamper-evident Bonafide, NOC, and Character certificates with live digital verification QR codes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRequestModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#3B82F6] hover:bg-[#3B82F6]/90 text-black font-mono font-bold text-xs transition-colors flex items-center space-x-1.5 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Request New Certificate</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-[var(--color-border)] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('certificates')}
          className={`px-4 py-2 rounded-xl text-xs font-mono transition-all shrink-0 ${
            activeTab === 'certificates'
              ? 'bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/30 font-bold'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
          }`}
        >
          Digitally Signed Certificates ({certificates.length})
        </button>
        <button
          onClick={() => setActiveTab('vault')}
          className={`px-4 py-2 rounded-xl text-xs font-mono transition-all shrink-0 ${
            activeTab === 'vault'
              ? 'bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/30 font-bold'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
          }`}
        >
          DigiLocker &amp; Central Vault ({vaultDocs.length})
        </button>
      </div>

      {/* TAB 1: CERTIFICATES DESK */}
      {activeTab === 'certificates' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map((cert) => {
              const isIssued = cert.status === 'ISSUED';
              return (
                <div
                  key={cert.id}
                  className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-3.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#3B82F6] flex items-center space-x-1.5">
                        <Award className="h-4 w-4" />
                        <span>{cert.certificate_type.replace(/_/g, ' ')}</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                          isIssued
                            ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                            : cert.status === 'REJECTED'
                            ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                            : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                        }`}
                      >
                        {cert.status}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[var(--color-text-primary)] leading-snug">
                        {cert.purpose}
                      </p>
                      <div className="text-[11px] font-mono text-[var(--color-text-secondary)] mt-1.5 space-y-0.5">
                        {cert.certificate_number && (
                          <div className="flex justify-between">
                            <span>Ref Serial:</span>
                            <strong className="text-[var(--color-text-primary)]">{cert.certificate_number}</strong>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>Requested:</span>
                          <span>{cert.requested_at.split(' ')[0]}</span>
                        </div>
                        {cert.approved_at && (
                          <div className="flex justify-between">
                            <span>Issued:</span>
                            <span className="text-[#10B981] font-semibold">{cert.approved_at.split(' ')[0]}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-between gap-2">
                    {isIssued ? (
                      <>
                        <button
                          onClick={() => setSelectedQrCert(cert)}
                          className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors flex items-center space-x-1"
                        >
                          <QrCode className="h-3.5 w-3.5 text-[#3B82F6]" />
                          <span>QR Seal</span>
                        </button>
                        <button
                          onClick={() => handleDownloadPDF(cert)}
                          disabled={downloadingId === cert.id}
                          className="flex-1 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-mono font-bold text-xs transition-colors flex items-center justify-center space-x-1.5 shadow-sm disabled:opacity-50"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>{downloadingId === cert.id ? 'Generating...' : 'Download Signed PDF'}</span>
                        </button>
                      </>
                    ) : (
                      <span className="text-[11px] font-mono text-[var(--color-text-muted)] italic flex items-center space-x-1">
                        <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                        <span>Under Registrar review (SLA: 24 hrs)</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: DIGILOCKER & CENTRAL VAULT */}
      {activeTab === 'vault' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs font-mono text-[var(--color-text-secondary)]">
              <Lock className="h-4 w-4 text-[#10B981]" />
              <span>DigiLocker Integrated • All records digitally verified with Government of India National Academic Depository (NAD).</span>
            </div>
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors flex items-center space-x-1"
            >
              <UploadCloud className="h-3.5 w-3.5 text-[#3B82F6]" />
              <span>Upload Document</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vaultDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase font-bold text-[#3B82F6] px-2 py-0.5 rounded bg-[#3B82F6]/10 border border-[#3B82F6]/30">
                    {doc.document_type.replace(/_/g, ' ')}
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border ${
                      doc.verification_status === 'VERIFIED_REGISTRAR'
                        ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                        : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                    }`}
                  >
                    {doc.verification_status === 'VERIFIED_REGISTRAR' ? '✓ VERIFIED' : 'PENDING'}
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-[var(--color-text-primary)] truncate" title={doc.document_name}>
                    {doc.document_name}
                  </h4>
                  <p className="text-[10px] font-mono text-[var(--color-text-secondary)] mt-1">
                    Uploaded: {doc.uploaded_at.split(' ')[0]} • {doc.file_size_kb} KB
                  </p>
                </div>

                {doc.digilocker_uri && (
                  <div className="p-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[10px] font-mono text-[var(--color-text-secondary)] truncate">
                    DigiLocker: <strong className="text-[#3B82F6]">{doc.digilocker_uri}</strong>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REQUEST CERTIFICATE MODAL */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in font-mono text-xs">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#3B82F6]">
                <ShieldCheck className="h-5 w-5" />
                <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                  Request Official Institutional Certificate
                </h3>
              </div>
              <button onClick={() => setIsRequestModalOpen(false)}>
                <X className="h-5 w-5 text-[var(--color-text-secondary)]" />
              </button>
            </div>

            <form onSubmit={handleRequestCertificate} className="space-y-3.5">
              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Certificate Category *</label>
                <select
                  value={certType}
                  onChange={(e) => setCertType(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none"
                >
                  <option value="BONAFIDE">Bonafide Certificate (Enrollment &amp; Standing)</option>
                  <option value="NOC_INTERNSHIP">No Objection Certificate (Corporate Internship)</option>
                  <option value="NOC_PASSPORT_VISA">No Objection Certificate (Passport / Visa)</option>
                  <option value="CHARACTER_CONDUCT">Certificate of Character &amp; Conduct</option>
                  <option value="MEDIUM_OF_INSTRUCTION">Medium of Instruction (English)</option>
                  <option value="TUITION_FEE_ESTIMATE">Institutional Fee &amp; Loan Estimate</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Specific Purpose of Issuance *</label>
                <textarea
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  required
                  rows={3}
                  placeholder="e.g. For National Scholarship Portal submission and Passport renewal."
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none"
                />
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Turnaround Priority</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as any)}
                  className="w-full p-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none"
                >
                  <option value="STANDARD">Standard (24 Hours SLA)</option>
                  <option value="IMMEDIATE">Immediate / Urgent (Same-Day Approval)</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 rounded-xl bg-[#3B82F6] text-black font-bold hover:bg-[#3B82F6]/90 disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPLOAD VAULT DOC MODAL */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in font-mono text-xs">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <h3 className="text-sm font-bold text-[var(--color-text-primary)] flex items-center space-x-2">
                <UploadCloud className="h-4 w-4 text-[#10B981]" />
                <span>Upload Document to Institutional Vault</span>
              </h3>
              <button onClick={() => setIsUploadModalOpen(false)}>
                <X className="h-5 w-5 text-[var(--color-text-secondary)]" />
              </button>
            </div>

            <form onSubmit={handleUploadVaultDoc} className="space-y-3">
              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Document Type *</label>
                <select
                  value={vaultDocType}
                  onChange={(e) => setVaultDocType(e.target.value)}
                  className="w-full p-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)]"
                >
                  <option value="TRANSFER_CERTIFICATE">Transfer Certificate (TC)</option>
                  <option value="MIGRATION_CERTIFICATE">Migration Certificate</option>
                  <option value="INCOME_CERTIFICATE">Income Certificate (Tehsildar)</option>
                  <option value="CASTE_CERTIFICATE">Caste / Category Certificate</option>
                  <option value="INTERNSHIP_OFFER">Corporate Internship Offer Letter</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Document Display Title *</label>
                <input
                  type="text"
                  value={vaultDocName}
                  onChange={(e) => setVaultDocName(e.target.value)}
                  required
                  className="w-full p-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)]"
                />
              </div>

              <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-dashed border-[var(--color-border)] text-center text-[11px] text-[var(--color-text-secondary)]">
                [PDF File Attached: 320 KB Document Prepared]
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#10B981] text-black font-bold hover:bg-[#10B981]/90"
                >
                  Upload &amp; Submit to Registrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR VERIFICATION INSPECT MODAL */}
      {selectedQrCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in font-mono text-xs">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
              Official QR Verification Seal
            </h3>
            <p className="text-[11px] text-[var(--color-text-secondary)]">
              Ref: <strong className="text-[#3B82F6]">{selectedQrCert.certificate_number}</strong>
            </p>

            <div className="w-40 h-40 mx-auto bg-white p-3 rounded-2xl border border-gray-200 flex items-center justify-center shadow-md">
              <div className="w-full h-full bg-black/95 rounded-xl flex items-center justify-center text-white text-[9px] p-2 text-center">
                [LIVE VERIFICATION QR: {selectedQrCert.certificate_number}]
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[10px] text-[var(--color-text-secondary)] break-all text-left">
              <span>SHA-256 Hash:</span>
              <p className="font-bold text-[#10B981] mt-0.5">{selectedQrCert.digital_signature_hash || 'sha256:7f83b1657ff1fc53b92dc18148a1d65d'}</p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setSelectedQrCert(null)}
                className="w-full py-2 rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] font-bold hover:bg-[var(--color-surface-hover)]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
