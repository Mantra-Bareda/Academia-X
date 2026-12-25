import React, { useState } from 'react';
import { Receipt, X, Printer, Download, CheckCircle2 } from 'lucide-react';
import type { FeeTransaction } from '../../types';
import { useToast } from '../../context/ToastContext';
import { downloadAuthenticatedFile } from '../../utils/downloadHelper';

interface FeeReceiptModalProps {
  isOpen: boolean;
  transaction?: FeeTransaction | null;
  onClose: () => void;
}

export function FeeReceiptModal({
  isOpen,
  transaction,
  onClose,
}: FeeReceiptModalProps) {
  const { showToast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen) return null;

  const receipt = transaction || {
    id: 'fee-01',
    studentId: 'user-stu-01',
    enrollmentId: '25ENG3CAI1025',
    semester: 5,
    academicYear: '2026-27',
    tuitionFee: 42000,
    examFee: 3500,
    labFee: 4500,
    libraryFee: 2000,
    totalAmount: 52000,
    amountPaid: 52000,
    balanceDue: 0,
    status: 'PAID' as const,
    paymentDate: '2026-07-15 10:30:00',
    receiptNumber: 'REC-2026-SEM5-8492',
  };

  const handlePrint = () => {
    window.print();
    showToast('Printed official institutional fee receipt', 'info');
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    showToast('Generating official fee voucher PDF from database...', 'info');
    try {
      const receiptNo = receipt.receiptNumber || 'REC-2026-SEM5-8492';
      await downloadAuthenticatedFile(
        `/api/students/fees/receipt/${receiptNo}/pdf`,
        `FeeReceipt_${receiptNo}.pdf`
      );
      showToast('Fee receipt PDF downloaded successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Error downloading fee receipt PDF', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      id="fee-receipt-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto animate-fade-in"
    >
      <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-xl w-full p-4 sm:p-6 space-y-4 sm:space-y-6 shadow-2xl relative overflow-hidden my-auto max-h-[92vh] overflow-y-auto">
        {/* Decorative corner accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#10B981]/10 rounded-full blur-2xl pointer-events-none" />

        {/* Modal Top Bar */}
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/30">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text-primary)] font-mono">
                Official Institutional Fee Receipt
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] font-mono">
                AcademiaX Institute of Advanced Technology
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            aria-label="Close receipt modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Printable Receipt Paper Container */}
        <div className="p-5 rounded-2xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-4 font-mono text-xs">
          {/* Header Metadata */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[var(--color-border)] gap-2">
            <div>
              <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">
                Receipt Number
              </span>
              <span className="font-bold text-sm text-[#3B82F6]">
                {receipt.receiptNumber || 'REC-2026-SEM5-8492'}
              </span>
            </div>
            <div className="sm:text-right">
              <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">
                Transaction Date
              </span>
              <span className="text-[var(--color-text-primary)]">
                {receipt.paymentDate || '2026-07-15 10:30:00'}
              </span>
            </div>
          </div>

          {/* Student Profile Info */}
          <div className="grid grid-cols-2 gap-3 pb-3 border-b border-[var(--color-border)]">
            <div>
              <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">
                Student Name
              </span>
              <span className="font-bold text-[var(--color-text-primary)]">
                Aryan Sharma
              </span>
            </div>
            <div>
              <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">
                Enrollment ID
              </span>
              <span className="font-mono text-[var(--color-text-primary)]">
                {receipt.enrollmentId}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">
                Program &amp; Semester
              </span>
              <span className="text-[var(--color-text-primary)]">
                B.Tech CSE (AI) • Sem {receipt.semester}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">
                Payment Status
              </span>
              <span className="inline-flex items-center space-x-1 font-bold text-[#10B981]">
                <CheckCircle2 className="h-3 w-3" />
                <span>{receipt.status}</span>
              </span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="space-y-1.5 py-1">
            <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">
              Fee Head Breakdown (₹ INR)
            </span>
            <div className="flex justify-between py-1 border-b border-[var(--color-border)]/50">
              <span className="text-[var(--color-text-secondary)]">Semester Tuition Fee</span>
              <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                ₹{receipt.tuitionFee.toLocaleString('en-IN')}.00
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-[var(--color-border)]/50">
              <span className="text-[var(--color-text-secondary)]">Lab &amp; Compute GPU Cluster Fee</span>
              <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                ₹{receipt.labFee.toLocaleString('en-IN')}.00
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-[var(--color-border)]/50">
              <span className="text-[var(--color-text-secondary)]">University Exam Assessment Fee</span>
              <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                ₹{receipt.examFee.toLocaleString('en-IN')}.00
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-[var(--color-border)]/50">
              <span className="text-[var(--color-text-secondary)]">Digital Library &amp; AI Tools Subscription</span>
              <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                ₹{receipt.libraryFee.toLocaleString('en-IN')}.00
              </span>
            </div>
            {receipt.hasHostel && (receipt.hostelFee || 0) > 0 && (
              <div className="flex justify-between py-1 border-b border-[var(--color-border)]/50 text-[#10B981]">
                <span>
                  Hostel Room &amp; Dining Fee {receipt.hostelDetails ? `(${receipt.hostelDetails.blockName}, Rm ${receipt.hostelDetails.roomNumber})` : ''}
                </span>
                <span className="font-semibold tabular-nums">
                  ₹{(receipt.hostelFee || 0).toLocaleString('en-IN')}.00
                </span>
              </div>
            )}
            {receipt.hasTransport && (receipt.transportFee || 0) > 0 && (
              <div className="flex justify-between py-1 border-b border-[var(--color-border)]/50 text-[#3B82F6]">
                <span>
                  Campus Transit Bus Pass {receipt.transportDetails ? `(${receipt.transportDetails.routeNumber} • ${receipt.transportDetails.routeName})` : ''}
                </span>
                <span className="font-semibold tabular-nums">
                  ₹{(receipt.transportFee || 0).toLocaleString('en-IN')}.00
                </span>
              </div>
            )}
            {!receipt.hasHostel && !receipt.hasTransport && (
              <div className="py-1 px-2 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-[10px] text-[var(--color-text-secondary)] flex items-center justify-between">
                <span>Direct Course Dues Only</span>
                <span className="font-semibold text-[var(--color-text-primary)]">Day Scholar • Zero Ancillary Levies</span>
              </div>
            )}
          </div>

          {/* Totals */}
          <div className="pt-2 border-t border-[var(--color-border)] space-y-1.5">
            <div className="flex justify-between text-xs text-[var(--color-text-secondary)]">
              <span>Total Assessed Fee:</span>
              <span className="tabular-nums">₹{receipt.totalAmount.toLocaleString('en-IN')}.00</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-[#10B981]">
              <span>Amount Paid (₹ INR):</span>
              <span className="tabular-nums">₹{receipt.amountPaid.toLocaleString('en-IN')}.00</span>
            </div>
            <div className="flex justify-between text-xs text-[var(--color-text-secondary)]">
              <span>Outstanding Balance Due:</span>
              <span className="tabular-nums font-semibold text-[var(--color-text-primary)]">
                ₹{receipt.balanceDue.toLocaleString('en-IN')}.00
              </span>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={handleDownload}
              className="px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#10B981] text-black font-mono text-xs font-bold hover:bg-[#10B981]/90 transition-colors shadow-sm"
          >
            Close Receipt
          </button>
        </div>
      </div>
    </div>
  );
}
