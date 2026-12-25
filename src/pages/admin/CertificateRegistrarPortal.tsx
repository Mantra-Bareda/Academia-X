import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Download,
  QrCode,
  FileText,
  Lock,
  ExternalLink,
  Check,
  X,
  Filter,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface CertificateRequest {
  id: string;
  certificate_type: string;
  student_id: string;
  student_name: string;
  enrollment_id: string;
  department: string;
  semester: number;
  email: string;
  purpose: string;
  urgency: string;
  status: string;
  requested_at: string;
  certificate_number?: string;
  digital_signature_hash?: string;
  pdf_url?: string;
}

interface VaultDoc {
  id: string;
  student_id: string;
  document_type: string;
  document_name: string;
  file_url: string;
  verification_status: string;
  uploaded_at: string;
  digilocker_uri?: string;
}

export function CertificateRegistrarPortal() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'queue' | 'vault' | 'verify'>('queue');
  const [requests, setRequests] = useState<CertificateRequest[]>([]);
  const [vaultDocs, setVaultDocs] = useState<VaultDoc[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Public Verification Terminal State
  const [verifySearchQuery, setVerifySearchQuery] = useState<string>('CERT-2026-BON-1092');
  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const token = localStorage.getItem('academia_x_token');

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const url = statusFilter === 'ALL'
        ? '/api/certificates/admin/requests'
        : `/api/certificates/admin/requests?status=${statusFilter}`;
      const res = await fetch(url, {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      const data = await res.json();
      if (data.success) {
        setRequests(data.requests || []);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch certificate requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchVaultDocs = async () => {
    try {
      const res = await fetch('/api/certificates/vault?studentId=user-stu-03', {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      const data = await res.json();
      if (data.success) {
        setVaultDocs(data.documents || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchVaultDocs();
  }, [statusFilter]);

  const handleReview = async (requestId: string, action: 'APPROVE' | 'REJECT') => {
    try {
      showToast(`Processing digital signature & ${action.toLowerCase()}...`, 'info');
      const res = await fetch('/api/certificates/admin/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          requestId,
          action,
          remarks: `Approved and signed by Registrar ${user?.fullName || 'Dr. S. Ramanujan'}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchRequests();
      } else {
        showToast(data.message || 'Action failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleVerifyVaultDoc = async (docId: string) => {
    try {
      const res = await fetch('/api/certificates/admin/verify-vault-doc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          documentId: docId,
          status: 'VERIFIED_REGISTRAR',
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Document verified with Registrar Digital Stamp!', 'success');
        fetchVaultDocs();
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleVerifyCertificateSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!verifySearchQuery.trim()) return;

    setIsSearching(true);
    try {
      const res = await fetch(`/api/certificates/verify/${encodeURIComponent(verifySearchQuery.trim())}`);
      const data = await res.json();
      if (data.success && data.valid) {
        setVerifyResult(data.certificate);
        showToast('Certificate authenticity cryptographically verified!', 'success');
      } else {
        setVerifyResult(null);
        showToast(data.message || 'Certificate not verified or revoked', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Verification error', 'error');
    } finally {
      setIsSearching(false);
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
              Office of the Registrar &amp; Certificates
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Office of the Registrar: Digital Signing &amp; Verification Desk
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
            Authorizes Bonafide, NOC, Character, and Loan Certificates with official institutional digital signatures.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs px-3 py-1.5 rounded-xl bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-bold">
            Registrar Services Online
          </span>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-[var(--color-border)] pb-2 overflow-x-auto">
        {[
          { id: 'queue', label: `Certificate Review & Signing Queue (${requests.length})` },
          { id: 'vault', label: 'Vault Document Verification' },
          { id: 'verify', label: 'Online Certificate Verification Terminal' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-mono transition-all shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/30 font-bold'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CERTIFICATE REVIEW QUEUE */}
      {activeTab === 'queue' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-[var(--color-text-secondary)]" />
              <span className="text-xs font-mono text-[var(--color-text-secondary)]">Filter Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] outline-none"
              >
                <option value="ALL">All Requests</option>
                <option value="REQUESTED">Pending Review (Requested)</option>
                <option value="ISSUED">Issued &amp; Signed</option>
              </select>
            </div>
            <span className="text-xs font-mono text-[var(--color-text-secondary)]">
              Showing {requests.length} records across 4 engineering departments
            </span>
          </div>

          <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                    <th className="py-2.5 px-3">Student Candidate</th>
                    <th className="py-2.5 px-3">Certificate Category</th>
                    <th className="py-2.5 px-3">Purpose / Sponsoring Body</th>
                    <th className="py-2.5 px-3">Requested Date</th>
                    <th className="py-2.5 px-3">Priority</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Registrar Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {requests.map((r) => {
                    const isIssued = r.status === 'ISSUED';
                    return (
                      <tr key={r.id} className="hover:bg-[var(--color-surface-hover)]">
                        <td className="py-3 px-3">
                          <span className="font-bold text-[var(--color-text-primary)] block">{r.student_name}</span>
                          <span className="text-[10px] text-[var(--color-text-secondary)] block">{r.enrollment_id} • {r.department}</span>
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#3B82F6]">{r.certificate_type.replace(/_/g, ' ')}</td>
                        <td className="py-3 px-3 text-[var(--color-text-primary)] max-w-xs truncate" title={r.purpose}>
                          {r.purpose}
                        </td>
                        <td className="py-3 px-3 text-[var(--color-text-secondary)]">{r.requested_at.split(' ')[0]}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            r.urgency === 'IMMEDIATE' ? 'bg-[#EF4444]/15 text-[#EF4444]' : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]'
                          }`}>
                            {r.urgency}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            isIssued
                              ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                              : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                          }`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right space-x-1.5">
                          {!isIssued ? (
                            <>
                              <button
                                onClick={() => handleReview(r.id, 'APPROVE')}
                                className="px-3 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-bold text-xs transition-colors shadow-sm"
                              >
                                Approve, Sign &amp; Issue
                              </button>
                              <button
                                onClick={() => handleReview(r.id, 'REJECT')}
                                className="px-2.5 py-1.5 rounded-xl bg-[#EF4444]/15 hover:bg-[#EF4444]/25 text-[#EF4444] border border-[#EF4444]/30 text-xs transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] font-mono text-[#10B981] font-semibold">
                              ✓ {r.certificate_number}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VAULT DOCUMENT VERIFICATION */}
      {activeTab === 'vault' && (
        <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <div>
              <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider flex items-center space-x-2">
                <Lock className="h-4 w-4 text-[#10B981]" />
                <span>Student Document Vault Verification Queue</span>
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] font-mono">
                Review and stamp Class X/XII Marksheets, Income Certificates, and Transfer Certificates
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-2.5 px-3">Document Title</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">DigiLocker Verification URI</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {vaultDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-[var(--color-surface-hover)]">
                    <td className="py-3 px-3 font-semibold text-[var(--color-text-primary)]">{doc.document_name}</td>
                    <td className="py-3 px-3 text-[#3B82F6]">{doc.document_type}</td>
                    <td className="py-3 px-3 text-[var(--color-text-secondary)]">{doc.digilocker_uri || 'Manual Upload'}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        doc.verification_status === 'VERIFIED_REGISTRAR'
                          ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                          : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                      }`}>
                        {doc.verification_status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {doc.verification_status !== 'VERIFIED_REGISTRAR' ? (
                        <button
                          onClick={() => handleVerifyVaultDoc(doc.id)}
                          className="px-3 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-bold text-xs"
                        >
                          Verify &amp; Stamp
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#10B981]">✓ Stamped by Registrar</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PUBLIC VERIFICATION TERMINAL */}
      {activeTab === 'verify' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-md space-y-4">
            <div>
              <h2 className="text-base font-bold font-mono text-[var(--color-text-primary)] flex items-center space-x-2">
                <QrCode className="h-5 w-5 text-[#3B82F6]" />
                <span>Public Certificate Verification Terminal</span>
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
                Enter any official certificate serial number (or digital fingerprint) to verify authenticity against the institutional registrar ledger.
              </p>
            </div>

            <form onSubmit={handleVerifyCertificateSearch} className="flex gap-2">
              <input
                type="text"
                value={verifySearchQuery}
                onChange={(e) => setVerifySearchQuery(e.target.value)}
                placeholder="e.g. CERT-2026-BON-1092"
                className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] font-mono text-xs text-[var(--color-text-primary)] outline-none focus:border-[#3B82F6]"
              />
              <button
                type="submit"
                disabled={isSearching}
                className="px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#3B82F6]/90 text-black font-mono font-bold text-xs transition-colors flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
              >
                <Search className="h-4 w-4" />
                <span>Verify Seal</span>
              </button>
            </form>
          </div>

          {verifyResult && (
            <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border-2 border-[#10B981]/50 shadow-xl space-y-4 font-mono text-xs animate-fade-in">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <div className="flex items-center space-x-2 text-[#10B981]">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-bold text-sm text-[var(--color-text-primary)]">
                    OFFICIALLY AUTHENTICATED CERTIFICATE
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-bold">
                  VALID &amp; ANCHORED
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <span className="text-[var(--color-text-secondary)] block">Certificate Ref:</span>
                  <span className="font-bold text-[#3B82F6] text-xs">{verifyResult.certificateNumber}</span>
                </div>
                <div>
                  <span className="text-[var(--color-text-secondary)] block">Category:</span>
                  <span className="font-bold text-[var(--color-text-primary)]">{verifyResult.certificateType}</span>
                </div>
                <div>
                  <span className="text-[var(--color-text-secondary)] block">Candidate Name:</span>
                  <span className="font-bold text-[var(--color-text-primary)]">{verifyResult.studentName}</span>
                </div>
                <div>
                  <span className="text-[var(--color-text-secondary)] block">Enrollment ID:</span>
                  <span className="font-bold text-[var(--color-text-primary)]">{verifyResult.enrollmentId}</span>
                </div>
                <div>
                  <span className="text-[var(--color-text-secondary)] block">Department:</span>
                  <span>{verifyResult.department} (Sem {verifyResult.semester})</span>
                </div>
                <div>
                  <span className="text-[var(--color-text-secondary)] block">Issue Date:</span>
                  <span>{verifyResult.issueDate.split(' ')[0]}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
                <span className="text-[10px] text-[var(--color-text-secondary)]">Purpose of Issuance:</span>
                <p className="text-[11px] font-semibold text-[var(--color-text-primary)]">{verifyResult.purpose}</p>
              </div>

              <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[10px] text-[var(--color-text-secondary)] break-all space-y-0.5">
                <span>Official Digital Verification Fingerprint:</span>
                <p className="text-[#3B82F6] font-bold">{verifyResult.digitalSignatureHash}</p>
              </div>

              <p className="text-[10px] text-[var(--color-text-muted)] italic text-center pt-1">
                Issued by Office of the Registrar, AcademiaX Institute of Technology. Legally admissible under Information Technology Act, 2000.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
