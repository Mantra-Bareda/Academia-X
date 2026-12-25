import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Download,
  Lock,
  Award,
  AlertTriangle,
  QrCode,
  Building,
  CreditCard,
  FileText,
  X,
  Clock,
  HelpCircle,
  CheckCircle2,
  Calendar,
  Check,
  Info,
  ShieldCheck,
  Bus,
  Home,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StudentService } from '../../services/studentService';
import { FeeReceiptModal } from '../../components/student/FeeReceiptModal';
import { useToast } from '../../context/ToastContext';
import type { FeeTransaction } from '../../types';

interface Installment {
  id: string;
  installment_number: number;
  title: string;
  amount: number;
  due_date: string;
  paid_amount: number;
  status: 'PAID' | 'PENDING' | 'OVERDUE';
  paid_date?: string;
  receipt_number?: string;
}

interface Scholarship {
  id: string;
  scholarship_name: string;
  concession_type: string;
  waiver_percentage: number;
  waiver_amount: number;
  status: 'SUBMITTED' | 'VERIFIED_BY_HOD' | 'APPROVED_FINANCE' | 'REJECTED';
  applied_at: string;
  remarks?: string;
}

interface LateFee {
  id: string;
  days_overdue: number;
  daily_rate: number;
  accrued_penalty: number;
  waived_amount: number;
  net_payable: number;
  status: 'ACCRUED' | 'WAIVED' | 'PARTIAL_WAIVER';
  waiver_reason?: string;
}

export function StudentFees() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [fees, setFees] = useState<FeeTransaction[]>([]);
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [lateFees, setLateFees] = useState<LateFee[]>([]);
  const [currentDue, setCurrentDue] = useState<number>(0);
  const [totalPaid, setTotalPaid] = useState<number>(52000);
  const [totalAssessed, setTotalAssessed] = useState<number>(78000);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);

  // Opted Ancillary Services State
  const [hasHostel, setHasHostel] = useState<boolean>(false);
  const [hasTransport, setHasTransport] = useState<boolean>(false);
  const [hostelFee, setHostelFee] = useState<number>(0);
  const [transportFee, setTransportFee] = useState<number>(0);
  const [hostelDetails, setHostelDetails] = useState<any>(null);
  const [transportDetails, setTransportDetails] = useState<any>(null);
  const [serviceCategory, setServiceCategory] = useState<string>('DAY_SCHOLAR_DIRECT');

  // Modals & Gateway State
  const [selectedReceiptTx, setSelectedReceiptTx] = useState<FeeTransaction | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [paymentAmount, setPaymentAmount] = useState<string>('26000');
  const [selectedInstallment, setSelectedInstallment] = useState<Installment | null>(null);
  const [paymentChannel, setPaymentChannel] = useState<'UPI_QR' | 'NETBANKING' | 'DEBIT_CARD' | 'BANK_CHALLAN'>('UPI_QR');
  const [selectedBank, setSelectedBank] = useState<string>('HDFC Bank');
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);

  // Concession Application Modal
  const [isScholarshipModalOpen, setIsScholarshipModalOpen] = useState<boolean>(false);
  const [scholarshipName, setScholarshipName] = useState<string>('National Engineering Merit Fellowship');
  const [concessionType, setConcessionType] = useState<string>('MERIT');
  const [waiverPercentage, setWaiverPercentage] = useState<number>(30);
  const [isSubmittingConcession, setIsSubmittingConcession] = useState<boolean>(false);

  // Hardship Waiver Modal
  const [isWaiverModalOpen, setIsWaiverModalOpen] = useState<boolean>(false);
  const [waiverReason, setWaiverReason] = useState<string>('Medical emergency during mid-term fee installment cycle');

  const token = localStorage.getItem('academia_x_token');

  const loadFinancialData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch from /api/finance/my-ledger
      const res = await fetch('/api/finance/my-ledger', {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json();
      if (data.success) {
        setInstallments(data.installments || []);
        setScholarships(data.scholarships || []);
        setLateFees(data.lateFees || []);

        const isHostel = Boolean(data.hasHostel ?? data.feeRecord?.has_hostel);
        const isTransport = Boolean(data.hasTransport ?? data.feeRecord?.has_transport);
        const hFee = Number(data.hostelFee ?? data.feeRecord?.hostel_fee ?? 0);
        const tFee = Number(data.transportFee ?? data.feeRecord?.transport_fee ?? 0);
        const hDetails = data.hostelDetails ?? data.feeRecord?.hostel_details ?? null;
        const tDetails = data.transportDetails ?? data.feeRecord?.transport_details ?? null;
        const sCategory = data.serviceCategory ?? data.feeRecord?.service_category ?? 'DAY_SCHOLAR_DIRECT';

        setHasHostel(isHostel);
        setHasTransport(isTransport);
        setHostelFee(hFee);
        setTransportFee(tFee);
        setHostelDetails(hDetails);
        setTransportDetails(tDetails);
        setServiceCategory(sCategory);

        if (data.feeRecord) {
          setTotalAssessed(data.feeRecord.total_amount);
          setTotalPaid(data.feeRecord.amount_paid);
          setCurrentDue(data.feeRecord.balance_due);
          setFees([
            {
              id: data.feeRecord.id,
              studentId: data.feeRecord.student_id,
              enrollmentId: user?.enrollmentId || '25ENG3CAI1025',
              semester: data.feeRecord.semester,
              academicYear: data.feeRecord.academic_year,
              tuitionFee: data.feeRecord.tuition_fee,
              examFee: data.feeRecord.exam_fee,
              labFee: data.feeRecord.lab_fee,
              libraryFee: data.feeRecord.library_fee,
              hostelFee: isHostel ? hFee : 0,
              hostelDetails: hDetails,
              hasHostel: isHostel,
              transportFee: isTransport ? tFee : 0,
              transportDetails: tDetails,
              hasTransport: isTransport,
              serviceCategory: sCategory,
              totalAmount: data.feeRecord.total_amount,
              amountPaid: data.feeRecord.amount_paid,
              balanceDue: data.feeRecord.balance_due,
              status: data.feeRecord.status,
              paymentDate: data.feeRecord.payment_date,
              receiptNumber: data.feeRecord.receipt_number,
            },
          ]);
        }
      } else {
        // Fallback to legacy StudentService
        const resOld = await StudentService.getFees();
        setFees(resOld.fees || []);
        setCurrentDue(resOld.currentDue || 0);
        setTotalPaid(resOld.totalPaid || 52000);
        setTotalAssessed(resOld.totalAssessed || 78000);
        setHasHostel(Boolean(resOld.hasHostel));
        setHasTransport(Boolean(resOld.hasTransport));
        setHostelFee(Number(resOld.hostelFee || 0));
        setTransportFee(Number(resOld.transportFee || 0));
        setHostelDetails(resOld.hostelDetails || null);
        setTransportDetails(resOld.transportDetails || null);
      }
    } catch (err) {
      console.error('Failed to load financial records:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFinancialData();
  }, []);

  const handleOpenReceipt = (tx: FeeTransaction) => {
    setSelectedReceiptTx(tx);
    setIsReceiptModalOpen(true);
  };

  const handleDownloadReceiptPDF = async (receiptNum?: string) => {
    const num = receiptNum || fees[0]?.receiptNumber || 'REC-2026-SEM5-8492';
    setIsDownloadingPdf(true);
    try {
      showToast('Generating official fee voucher PDF from database...', 'info');
      const res = await fetch(`/api/students/fees/receipt/${num}/pdf`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        throw new Error('Failed to generate fee receipt PDF');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `FeeReceipt_${num}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast(`Fee receipt ${num} PDF downloaded`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Error downloading receipt PDF', 'error');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleOpenInstallmentPayment = (inst: Installment) => {
    setSelectedInstallment(inst);
    setPaymentAmount(inst.amount.toString());
    setIsPaymentModalOpen(true);
  };

  const handleProcessPayment = async () => {
    setIsProcessingPayment(true);
    try {
      if (selectedInstallment) {
        const res = await fetch('/api/finance/installments/pay', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            installmentId: selectedInstallment.id,
            paymentMethod: paymentChannel,
            gatewayRef: `GW-${paymentChannel}-${Date.now()}`,
          }),
        });
        const data = await res.json();
        if (data.success) {
          showToast(data.message, 'success');
          setIsPaymentModalOpen(false);
          await loadFinancialData();
        } else {
          showToast(data.message || 'Payment failed', 'error');
        }
      } else {
        // Generic partial payment
        const amt = parseFloat(paymentAmount);
        const res = await StudentService.payFee(amt, fees[0]?.id);
        showToast(res.message || `Payment of ₹${amt.toLocaleString('en-IN')} confirmed!`, 'success');
        setIsPaymentModalOpen(false);
        await loadFinancialData();
      }
    } catch (err: any) {
      showToast(err.message || 'Payment processing failed', 'error');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleApplyScholarship = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingConcession(true);
    try {
      const res = await fetch('/api/finance/scholarships/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          scholarshipName,
          concessionType,
          waiverPercentage,
          incomeBracket: 'General Means',
          cgpa: 8.85,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setIsScholarshipModalOpen(false);
        await loadFinancialData();
      } else {
        showToast(data.message || 'Failed to submit application', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmittingConcession(false);
    }
  };

  const handleWaiveLateFee = async () => {
    if (lateFees.length === 0) return;
    try {
      const res = await fetch('/api/finance/late-fees/waive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          lateFeeId: lateFees[0].id,
          waiverReason,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setIsWaiverModalOpen(false);
        await loadFinancialData();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 font-sans max-w-7xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Student Fee Ledger, EMI Installments &amp; Scholarships
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)]">
            {user?.fullName || 'Aryan Sharma'} ({user?.enrollmentId || '25ENG3CAI1025'}) • Semester V • Official Institutional Ledger (AICTE/UGC Norms)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsScholarshipModalOpen(true)}
            className="h-10 px-3.5 rounded-md bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
          >
            <Award className="h-4 w-4 text-[#F59E0B]" />
            <span>Apply for Scholarship</span>
          </button>
          <button
            onClick={() => handleDownloadReceiptPDF()}
            disabled={isDownloadingPdf}
            className="h-10 px-4 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-medium text-white transition-colors flex items-center space-x-1.5 disabled:opacity-50 shadow-sm"
          >
            <Download className="h-4 w-4" />
            <span>{isDownloadingPdf ? 'Generating...' : 'Official PDF Receipt'}</span>
          </button>
        </div>
      </div>

      {/* 3 Metric Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1.5">
          <span className="text-xs font-medium text-[var(--color-text-secondary)] block">
            Total Assessed Fees (Sem V)
          </span>
          <span className="text-2xl font-bold font-mono text-[var(--color-text-primary)] tabular-nums block">
            ₹{totalAssessed.toLocaleString('en-IN')}.00
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">
            {hasHostel && hasTransport
              ? `Tuition + Labs + Exam + Hostel (₹${(hostelFee / 1000).toFixed(0)}k) + Bus (₹${(transportFee / 1000).toFixed(0)}k)`
              : hasHostel
              ? `Tuition + Labs + Exam + Hostel (₹${(hostelFee / 1000).toFixed(0)}k)`
              : hasTransport
              ? `Tuition + Labs + Exam + Bus (₹${(transportFee / 1000).toFixed(0)}k)`
              : 'Direct Academic Dues (Tuition, Lab, Exam, Library) • Zero Ancillary Fees'}
          </span>
        </div>

        <div className="p-5 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1.5">
          <span className="text-xs font-medium text-[var(--color-text-secondary)] block">
            Total Amount Cleared
          </span>
          <span className="text-2xl font-bold font-mono text-[#10B981] tabular-nums block">
            ₹{totalPaid.toLocaleString('en-IN')}.00
          </span>
          <div className="flex items-center space-x-1.5 text-xs text-[#10B981]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Bank Settled &amp; Posted to Daybook</span>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1.5">
          <span className="text-xs font-medium text-[var(--color-text-secondary)] block">
            Current Outstanding Balance
          </span>
          <span className={`text-2xl font-bold font-mono tabular-nums block ${
            currentDue > 0 ? 'text-[#F59E0B]' : 'text-[#10B981]'
          }`}>
            ₹{currentDue.toLocaleString('en-IN')}.00
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">
            {currentDue === 0 ? '✓ All Dues Fully Settled' : 'Installment Tranche Pending'}
          </span>
        </div>
      </div>

      {/* OPTED CAMPUS SERVICES & ANCILLARY DUES STATUS */}
      <div className="p-5 sm:p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--color-text-primary)] flex items-center space-x-2">
              <Building className="h-4 w-4 text-[#3B82F6]" />
              <span>Opted Campus Services &amp; Ancillary Fee Allocation</span>
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Dynamic fee assessment based on active hostel room allotment and campus bus passes
            </p>
          </div>
          <div className="flex items-center space-x-1.5 font-mono text-[11px] px-2.5 py-1 rounded-md bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)]">
            <span className="h-2 w-2 rounded-full bg-[#10B981] inline-block animate-pulse"></span>
            <span>
              {hasHostel && hasTransport
                ? 'Hostel Resident + Bus Pass Active'
                : hasHostel
                ? 'Hostel Resident (No Transit Pass)'
                : hasTransport
                ? 'Day Scholar (Transit Pass Active)'
                : 'Day Scholar • Direct Course Only'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Hostel Service Card */}
          <div className={`p-4 rounded-xl border transition-all ${
            hasHostel
              ? 'bg-[var(--color-surface-secondary)]/90 border-[#10B981]/40'
              : 'bg-[var(--color-surface-secondary)]/30 border-dashed border-[var(--color-border)]'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Home className={`h-4 w-4 ${hasHostel ? 'text-[#10B981]' : 'text-[var(--color-text-muted)]'}`} />
                <span className="text-xs font-bold text-[var(--color-text-primary)]">
                  Hostel Allotment &amp; Dining
                </span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                hasHostel
                  ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                  : 'bg-[var(--color-surface-primary)] text-[var(--color-text-muted)] border-[var(--color-border)]'
              }`}>
                {hasHostel ? 'OPTED IN • ACTIVE' : 'NOT APPLICABLE'}
              </span>
            </div>
            {hasHostel ? (
              <div className="mt-3 space-y-1.5 font-mono text-xs">
                <div className="flex justify-between text-[var(--color-text-secondary)]">
                  <span>Allotted Room:</span>
                  <span className="font-semibold text-[var(--color-text-primary)]">
                    {hostelDetails?.blockName || 'Block A'}, Rm {hostelDetails?.roomNumber || '304'}
                  </span>
                </div>
                <div className="flex justify-between text-[var(--color-text-secondary)]">
                  <span>Room Type:</span>
                  <span className="text-[var(--color-text-primary)]">{hostelDetails?.roomType || 'Double Occupancy (AC)'}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[var(--color-border)] font-bold text-[var(--color-text-primary)]">
                  <span>Semester Hostel Fee:</span>
                  <span className="text-[#10B981]">₹{hostelFee.toLocaleString('en-IN')}.00</span>
                </div>
              </div>
            ) : (
              <div className="mt-3 text-xs text-[var(--color-text-secondary)]">
                <p>No active hostel room allotment on record. Zero boarding or mess fee added to your dues.</p>
                <span className="text-[11px] text-[var(--color-text-muted)] block mt-1">Status: Day Scholar / Independent Residence</span>
              </div>
            )}
          </div>

          {/* Transport Service Card */}
          <div className={`p-4 rounded-xl border transition-all ${
            hasTransport
              ? 'bg-[var(--color-surface-secondary)]/90 border-[#3B82F6]/40'
              : 'bg-[var(--color-surface-secondary)]/30 border-dashed border-[var(--color-border)]'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bus className={`h-4 w-4 ${hasTransport ? 'text-[#3B82F6]' : 'text-[var(--color-text-muted)]'}`} />
                <span className="text-xs font-bold text-[var(--color-text-primary)]">
                  Campus Transit &amp; Bus Pass
                </span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                hasTransport
                  ? 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30'
                  : 'bg-[var(--color-surface-primary)] text-[var(--color-text-muted)] border-[var(--color-border)]'
              }`}>
                {hasTransport ? 'OPTED IN • ACTIVE' : 'NOT APPLICABLE'}
              </span>
            </div>
            {hasTransport ? (
              <div className="mt-3 space-y-1.5 font-mono text-xs">
                <div className="flex justify-between text-[var(--color-text-secondary)]">
                  <span>Route Number:</span>
                  <span className="font-semibold text-[var(--color-text-primary)]">
                    {transportDetails?.routeNumber || 'R-04'} ({transportDetails?.routeName || 'North Ring Road'})
                  </span>
                </div>
                <div className="flex justify-between text-[var(--color-text-secondary)]">
                  <span>Digital Pass ID:</span>
                  <span className="text-[var(--color-text-primary)]">{transportDetails?.passNumber || 'BUS-2026-004'}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[var(--color-border)] font-bold text-[var(--color-text-primary)]">
                  <span>Semester Transit Fee:</span>
                  <span className="text-[#3B82F6]">₹{transportFee.toLocaleString('en-IN')}.00</span>
                </div>
              </div>
            ) : (
              <div className="mt-3 text-xs text-[var(--color-text-secondary)]">
                <p>No active campus bus pass issued. Zero commute transportation fee added to your dues.</p>
                <span className="text-[11px] text-[var(--color-text-muted)] block mt-1">Status: Self-commuter / Walking distance</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 1: INSTALLMENT SCHEDULE (EMI TRANCHES) */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--color-text-primary)] flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-[#3B82F6]" />
              <span>Semester Installment Tranches (Payment Schedule)</span>
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Statutory 3-tranche installment structure with flexible online clearing
            </p>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#3B82F6]">
            3 Tranches Defined
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {installments.map((inst) => {
            const isPaid = inst.status === 'PAID';
            const isOverdue = inst.status === 'OVERDUE';
            return (
              <div
                key={inst.id}
                className={`p-4 rounded-xl border transition-all ${
                  isPaid
                    ? 'bg-[var(--color-surface-secondary)]/40 border-[#10B981]/30'
                    : isOverdue
                    ? 'bg-[#EF4444]/5 border-[#EF4444]/40'
                    : 'bg-[var(--color-surface-secondary)]/80 border-[var(--color-border)]'
                } space-y-3`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[var(--color-text-primary)]">
                    Tranche {inst.installment_number}
                  </span>
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 rounded font-bold border ${
                      isPaid
                        ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                        : isOverdue
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                        : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                    }`}
                  >
                    {inst.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[var(--color-text-primary)] truncate" title={inst.title}>
                    {inst.title}
                  </h3>
                  <div className="flex justify-between text-xs font-mono mt-1 text-[var(--color-text-secondary)]">
                    <span>Due Date:</span>
                    <span className="text-[var(--color-text-primary)] font-medium">{inst.due_date}</span>
                  </div>
                  <div className="flex justify-between text-sm font-mono mt-0.5">
                    <span className="text-[var(--color-text-secondary)] text-xs">Amount:</span>
                    <span className="font-bold text-[var(--color-text-primary)]">₹{inst.amount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--color-border)]/60 flex items-center justify-between">
                  {isPaid ? (
                    <div className="text-[11px] font-mono text-[#10B981] flex items-center space-x-1">
                      <Check className="h-3.5 w-3.5" />
                      <span>Settled ({inst.receipt_number || 'Cleared'})</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleOpenInstallmentPayment(inst)}
                      className="w-full py-2 rounded-lg bg-[#10B981] hover:bg-[#10B981]/90 text-black font-mono font-bold text-xs transition-colors flex items-center justify-center space-x-1 shadow-sm"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      <span>Pay Tranche {inst.installment_number}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: SCHOLARSHIPS & WAIVERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <div className="flex items-center space-x-2">
              <Award className="h-4 w-4 text-[#F59E0B]" />
              <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider">
                Merit &amp; Means Scholarships
              </h2>
            </div>
            <button
              onClick={() => setIsScholarshipModalOpen(true)}
              className="text-xs font-mono text-[#3B82F6] hover:underline"
            >
              + Apply New
            </button>
          </div>

          {scholarships.length === 0 ? (
            <p className="text-xs text-[var(--color-text-secondary)] font-mono py-4 text-center">
              No active scholarship concessions on file.
            </p>
          ) : (
            <div className="space-y-3">
              {scholarships.map((s) => (
                <div key={s.id} className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1.5 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--color-text-primary)]">{s.scholarship_name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                      {s.status}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-[var(--color-text-secondary)]">
                    <span>Concession: {s.waiver_percentage}% Tuition Waiver</span>
                    <span className="font-bold text-[#10B981]">₹{s.waiver_amount.toLocaleString('en-IN')} Credited</span>
                  </div>
                  {s.remarks && (
                    <p className="text-[10px] text-[var(--color-text-muted)] italic">
                      Remarks: {s.remarks}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* LATE FEE ACCRUAL / CONCESSIONS */}
        <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
              <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider">
                Automated Late Fee Penalty Tracker
              </h2>
            </div>
            <span className="text-[11px] font-mono text-[var(--color-text-secondary)]">₹50/Day Policy</span>
          </div>

          {lateFees.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-xs font-mono text-[#10B981] flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Zero overdue penalties accrued! All active installments are within statutory deadlines.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {lateFees.map((lf) => (
                <div key={lf.id} className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span>Days Overdue: <strong className="text-[#EF4444]">{lf.days_overdue} Days</strong></span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">{lf.status}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span>Accrued Penalty: ₹{lf.accrued_penalty}</span>
                    <span>Waived: ₹{lf.waived_amount}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[var(--color-text-primary)] pt-1 border-t border-[var(--color-border)]">
                    <span>Net Penalty Payable:</span>
                    <span className="text-[#EF4444]">₹{lf.net_payable}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-1">
            <button
              onClick={() => setIsWaiverModalOpen(true)}
              className="text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:underline flex items-center space-x-1"
            >
              <Info className="h-3 w-3" />
              <span>Facing medical/financial hardship? Submit penalty waiver request →</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 3: OFFICIAL ITEMIZED LEDGER */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div>
            <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider">
              Itemized Fee Records &amp; Transactions
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono">
              Official institutional fee records with transaction timestamps and receipt IDs
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedInstallment(null);
              setPaymentAmount('26000');
              setIsPaymentModalOpen(true);
            }}
            className="px-3.5 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-mono text-xs font-bold transition-colors flex items-center space-x-1.5 shadow-sm"
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>Pay Fee Online (₹)</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                <th className="py-2.5 px-3">Receipt / Ref</th>
                <th className="py-2.5 px-3">Semester</th>
                <th className="py-2.5 px-3">Tuition</th>
                <th className="py-2.5 px-3">Lab &amp; Exam</th>
                <th className="py-2.5 px-3">Opted Services</th>
                <th className="py-2.5 px-3">Total Amount</th>
                <th className="py-2.5 px-3">Paid (₹)</th>
                <th className="py-2.5 px-3">Balance</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {fees.map((fee) => (
                <tr key={fee.id} className="hover:bg-[var(--color-surface-secondary)]/50 transition-colors">
                  <td className="py-3 px-3">
                    <span className="font-bold text-[#3B82F6] block">
                      {fee.receiptNumber || 'REC-2026-SEM5-8492'}
                    </span>
                    <span className="text-[10px] text-[var(--color-text-secondary)] block">
                      {fee.paymentDate || '2026-07-20 11:30'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-[var(--color-text-primary)]">
                    Sem {fee.semester} ({fee.academicYear})
                  </td>
                  <td className="py-3 px-3 tabular-nums text-[var(--color-text-primary)]">
                    ₹{fee.tuitionFee.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 tabular-nums text-[var(--color-text-secondary)]">
                    ₹{(fee.labFee + fee.examFee).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-[11px]">
                    {fee.hasHostel && fee.hasTransport ? (
                      <span className="text-[#10B981] block">
                        Hostel (₹{((fee.hostelFee || 0)/1000).toFixed(0)}k) + Bus (₹{((fee.transportFee || 0)/1000).toFixed(0)}k)
                      </span>
                    ) : fee.hasHostel ? (
                      <span className="text-[#10B981] block">Hostel (₹{((fee.hostelFee || 0)/1000).toFixed(0)}k)</span>
                    ) : fee.hasTransport ? (
                      <span className="text-[#3B82F6] block">Bus (₹{((fee.transportFee || 0)/1000).toFixed(0)}k)</span>
                    ) : (
                      <span className="text-[var(--color-text-muted)] block">None (Course Only)</span>
                    )}
                  </td>
                  <td className="py-3 px-3 tabular-nums font-bold text-[var(--color-text-primary)]">
                    ₹{fee.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 tabular-nums font-bold text-[#10B981]">
                    ₹{fee.amountPaid.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 tabular-nums text-[var(--color-text-secondary)]">
                    ₹{fee.balanceDue.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        fee.status === 'PAID'
                          ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                          : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                      }`}
                    >
                      {fee.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right space-x-2">
                    <button
                      onClick={() => handleDownloadReceiptPDF(fee.receiptNumber)}
                      className="px-2 py-1 rounded-lg bg-[#3B82F6]/10 hover:bg-[#3B82F6]/20 border border-[#3B82F6]/30 text-[10px] font-mono text-[#3B82F6] transition-colors inline-flex items-center space-x-1"
                      title="Download Official PDF Receipt"
                    >
                      <Download className="h-3 w-3" />
                      <span>PDF</span>
                    </button>
                    <button
                      onClick={() => handleOpenReceipt(fee)}
                      className="px-2.5 py-1 rounded-lg bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-[10px] font-mono text-[var(--color-text-primary)] transition-colors inline-flex items-center space-x-1"
                    >
                      <Receipt className="h-3 w-3 text-[#3B82F6]" />
                      <span>Receipt</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Itemized Fee Head Breakdown Strip */}
        <div className="pt-3 border-t border-[var(--color-border)]">
          <h3 className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider mb-2 font-mono">
            Itemized Component Breakdown (Semester V Assessment)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-text-muted)] block">Tuition</span>
              <span className="font-bold text-[var(--color-text-primary)]">₹{(fees[0]?.tuitionFee || 65000).toLocaleString('en-IN')}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-text-muted)] block">Laboratory/Compute</span>
              <span className="font-bold text-[var(--color-text-primary)]">₹{(fees[0]?.labFee || 7500).toLocaleString('en-IN')}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-text-muted)] block">Exam &amp; CIE</span>
              <span className="font-bold text-[var(--color-text-primary)]">₹{(fees[0]?.examFee || 3500).toLocaleString('en-IN')}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
              <span className="text-[10px] text-[var(--color-text-muted)] block">Library/Digital</span>
              <span className="font-bold text-[var(--color-text-primary)]">₹{(fees[0]?.libraryFee || 2000).toLocaleString('en-IN')}</span>
            </div>
            {hasHostel && hostelFee > 0 && (
              <div className="p-2.5 rounded-lg bg-[#10B981]/10 border border-[#10B981]/30">
                <span className="text-[10px] text-[#10B981] font-semibold block">Hostel &amp; Mess</span>
                <span className="font-bold text-[#10B981]">₹{hostelFee.toLocaleString('en-IN')}</span>
              </div>
            )}
            {hasTransport && transportFee > 0 && (
              <div className="p-2.5 rounded-lg bg-[#3B82F6]/10 border border-[#3B82F6]/30">
                <span className="text-[10px] text-[#3B82F6] font-semibold block">Transit Bus Pass</span>
                <span className="font-bold text-[#3B82F6]">₹{transportFee.toLocaleString('en-IN')}</span>
              </div>
            )}
            {!hasHostel && !hasTransport && (
              <div className="col-span-2 p-2.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-between text-[11px] text-[var(--color-text-secondary)]">
                <span>Day Scholar Category:</span>
                <span className="font-semibold text-[var(--color-text-primary)]">Direct Course Dues Only</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MULTI-CHANNEL PAYMENT GATEWAY MODAL */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in font-mono overflow-y-auto">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-lg w-full p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <CreditCard className="h-5 w-5" />
                <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
                  AcademiaX Fee Payment Gateway
                </h2>
              </div>
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Target Tranche Banner */}
            {selectedInstallment ? (
              <div className="p-3 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-xs text-[#3B82F6]">
                Paying: <strong>{selectedInstallment.title}</strong> (Due: {selectedInstallment.due_date})
              </div>
            ) : null}

            {/* Payment Channel Selector */}
            <div className="space-y-1.5 text-xs">
              <label className="text-[var(--color-text-secondary)] block text-[11px]">Select Payment Mode:</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'UPI_QR', label: 'UPI / QR', icon: QrCode },
                  { id: 'NETBANKING', label: 'NetBanking', icon: Building },
                  { id: 'DEBIT_CARD', label: 'Cards (Visa/MC)', icon: CreditCard },
                  { id: 'BANK_CHALLAN', label: 'Bank Challan', icon: FileText },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentChannel(m.id as any)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      paymentChannel === m.id
                        ? 'bg-[#10B981]/15 border-[#10B981] text-[#10B981] font-bold'
                        : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <m.icon className="h-4 w-4 mx-auto mb-1" />
                    <span className="text-[10px] block">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Channel-Specific Interactive Body */}
            {paymentChannel === 'UPI_QR' && (
              <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-center space-y-2">
                <div className="w-32 h-32 mx-auto bg-white p-2 rounded-xl border border-gray-200 flex items-center justify-center">
                  <div className="w-full h-full bg-black/90 rounded-lg flex items-center justify-center text-white text-[9px] font-mono p-1 text-center">
                    [DYNAMIC UPI QR: ₹{paymentAmount} to ACADEMIAX]
                  </div>
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)]">
                  Scan with GPay, PhonePe, Paytm, or BHIM to pay instantly.
                </p>
              </div>
            )}

            {paymentChannel === 'NETBANKING' && (
              <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 text-xs">
                <label className="text-[var(--color-text-secondary)] block text-[11px]">Choose Preferred Bank:</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full p-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none"
                >
                  <option value="HDFC Bank">HDFC Bank (Instant Clearance)</option>
                  <option value="State Bank of India">State Bank of India (SBI)</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="Axis Bank">Axis Bank</option>
                  <option value="Punjab National Bank">Punjab National Bank</option>
                </select>
              </div>
            )}

            {paymentChannel === 'DEBIT_CARD' && (
              <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 text-xs">
                <input
                  type="text"
                  placeholder="Card Number (4532 •••• •••• 9012)"
                  defaultValue="4532 8912 3012 9012"
                  className="w-full p-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="MM/YY"
                    defaultValue="08/29"
                    className="p-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)]"
                  />
                  <input
                    type="password"
                    placeholder="CVV"
                    defaultValue="891"
                    className="p-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)]"
                  />
                </div>
              </div>
            )}

            {paymentChannel === 'BANK_CHALLAN' && (
              <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1 text-xs text-[var(--color-text-secondary)]">
                <p>Virtual Account: <strong className="text-[var(--color-text-primary)]">ACADX25ENG3CAI1025</strong></p>
                <p>IFSC Code: <strong className="text-[var(--color-text-primary)]">HDFC0001928</strong></p>
                <p className="text-[10px] text-[var(--color-text-muted)]">RTGS/NEFT transactions reconcile within 4 hours automatically.</p>
              </div>
            )}

            {/* Amount display */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-[var(--color-text-secondary)]">Payable Amount:</span>
              <span className="text-lg font-bold text-[#10B981]">₹{Number(paymentAmount).toLocaleString('en-IN')}.00</span>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-[var(--color-border)]">
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-secondary)]"
              >
                Cancel
              </button>
              <button
                onClick={handleProcessPayment}
                disabled={isProcessingPayment}
                className="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black text-xs font-bold transition-colors flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
              >
                {isProcessingPayment ? (
                  <span>Processing Gateway...</span>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Authorize ₹{Number(paymentAmount).toLocaleString('en-IN')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCHOLARSHIP APPLICATION MODAL */}
      {isScholarshipModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in font-mono text-xs overflow-y-auto">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-md w-full p-4 sm:p-6 space-y-4 shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#F59E0B]">
                <Award className="h-5 w-5" />
                <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                  Apply for Institutional Fee Concession
                </h3>
              </div>
              <button onClick={() => setIsScholarshipModalOpen(false)}>
                <X className="h-5 w-5 text-[var(--color-text-secondary)]" />
              </button>
            </div>

            <form onSubmit={handleApplyScholarship} className="space-y-3">
              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Scholarship Title *</label>
                <input
                  type="text"
                  value={scholarshipName}
                  onChange={(e) => setScholarshipName(e.target.value)}
                  required
                  className="w-full p-2 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)]"
                />
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Concession Category *</label>
                <select
                  value={concessionType}
                  onChange={(e) => setConcessionType(e.target.value)}
                  className="w-full p-2 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)]"
                >
                  <option value="MERIT">Merit (&gt;8.5 CGPA Top Percentile)</option>
                  <option value="MEANS_NEED_BASED">Needs / Income Based (&lt; ₹2.5 LPA)</option>
                  <option value="SPORTS_QUOTA">State / National Sports Quota</option>
                  <option value="STAFF_WARD">Faculty &amp; Staff Ward Concession</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Tuition Waiver Percentage ({waiverPercentage}%)</label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={waiverPercentage}
                  onChange={(e) => setWaiverPercentage(Number(e.target.value))}
                  className="w-full accent-[#10B981]"
                />
                <span className="text-[11px] text-[#10B981] font-bold block mt-1">
                  Est. Waiver Credit: ₹{((65000 * waiverPercentage) / 100).toLocaleString('en-IN')} off Sem V Tuition
                </span>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setIsScholarshipModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingConcession}
                  className="px-4 py-1.5 rounded-lg bg-[#F59E0B] text-black font-bold hover:bg-[#F59E0B]/90"
                >
                  {isSubmittingConcession ? 'Submitting...' : 'Submit to HOD'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HARDSHIP WAIVER MODAL */}
      {isWaiverModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in font-mono text-xs overflow-y-auto">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-md w-full p-4 sm:p-6 space-y-4 shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
            <h3 className="text-sm font-bold text-[var(--color-text-primary)] flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-[#3B82F6]" />
              <span>Late Fee Penalty Waiver Request</span>
            </h3>
            <p className="text-[11px] text-[var(--color-text-secondary)]">
              Requests are reviewed by Department HOD and Dean of Academic Affairs.
            </p>
            <textarea
              value={waiverReason}
              onChange={(e) => setWaiverReason(e.target.value)}
              rows={3}
              className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)]"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setIsWaiverModalOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                Close
              </button>
              <button
                onClick={handleWaiveLateFee}
                className="px-4 py-1.5 rounded-lg bg-[#3B82F6] text-black font-bold"
              >
                Submit Waiver Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fee Receipt Modal */}
      <FeeReceiptModal
        isOpen={isReceiptModalOpen}
        transaction={selectedReceiptTx}
        onClose={() => setIsReceiptModalOpen(false)}
      />
    </div>
  );
}
