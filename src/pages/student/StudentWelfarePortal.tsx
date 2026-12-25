import React, { useState, useEffect } from 'react';
import {
  HeartHandshake,
  QrCode,
  CreditCard,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Send,
  Zap,
  Info,
  Calendar,
  Receipt,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function StudentWelfarePortal() {
  const { user, token: authContextToken } = useAuth();
  const { showToast } = useToast();

  const getAuthToken = () => authContextToken || localStorage.getItem('academia_x_token') || localStorage.getItem('token') || '';

  const [vouchers, setVouchers] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [pools, setPools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Application Form State
  const [category, setCategory] = useState('MEAL_INSECURITY');
  const [amount, setAmount] = useState('1500');
  const [justification, setJustification] = useState('');
  const [selectedPoolId, setSelectedPoolId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchVouchers = async () => {
    try {
      const res = await fetch('/api/welfare/vouchers/my', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setVouchers(data.vouchers);
      }
    } catch (err) {
      console.error('Failed to load vouchers:', err);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await fetch('/api/welfare/grants/my', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setRequests(data.requests);
      }
    } catch (err) {
      console.error('Failed to load grant requests:', err);
    }
  };

  const fetchPools = async () => {
    try {
      const res = await fetch('/api/welfare/pools', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setPools(data.pools);
        if (data.pools.length > 0 && !selectedPoolId) {
          setSelectedPoolId(data.pools[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load pools:', err);
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      await Promise.all([fetchVouchers(), fetchRequests(), fetchPools()]);
      setLoading(false);
    };
    loadAll();
  }, [authContextToken]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!justification) {
      showToast('Please provide a brief justification', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/welfare/grants/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify({
          category,
          amountRequested: Number(amount),
          poolId: selectedPoolId,
          justification,
        }),
      });

      const data = await res.json();
      if (data.success) {
        if (data.fastTrack) {
          showToast(
            `Fast-Track relief approved. Digital voucher ${data.voucherCode} issued.`,
            'success'
          );
        } else {
          showToast(
            `Emergency grant submitted. Arbiter SLA: 4 hours. Ref: ${data.grantId}`,
            'info'
          );
        }
        setJustification('');
        await Promise.all([fetchVouchers(), fetchRequests(), fetchPools()]);
      } else {
        showToast(data.message || 'Application submission failed', 'error');
      }
    } catch (err) {
      showToast('Failed to submit application', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const isFastTrackEligible = category === 'MEAL_INSECURITY' && Number(amount) <= 2000;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* 1. Header Banner */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Emergency Student Relief &amp; Digital Voucher Wallet
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Confidential, stigma-free campus micro-relief funded by alumni escrows. Vouchers are closed-loop, instant, and redeemable at campus dining halls and bookstore.
          </p>
        </div>
        <button
          onClick={() => {
            fetchVouchers();
            fetchRequests();
            showToast('Voucher wallet refreshed', 'info');
          }}
          className="h-10 px-4 rounded-md bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-primary)] transition-colors inline-flex items-center space-x-2 shrink-0 self-start md:self-auto"
        >
          <RefreshCw className="w-4 h-4 text-[var(--color-text-secondary)]" />
          <span>Refresh Wallet</span>
        </button>
      </div>

      {/* 2. Main Grid: Application (Left) & Digital Vouchers Wallet (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Relief Application Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[var(--color-surface-primary)] p-6 rounded-xl border border-[var(--color-border)] shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <h3 className="text-base font-semibold text-[var(--color-text-primary)] flex items-center space-x-2">
                <HeartHandshake className="w-4 h-4 text-[#3B82F6]" />
                <span>Apply for Micro-Relief</span>
              </h3>
              <span className="px-2.5 py-0.5 bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border)] text-xs font-medium rounded-sm">
                Max ₹5,000
              </span>
            </div>

            {/* Fast Track Callout */}
            <div
              className={`p-3.5 rounded-lg border text-xs transition-all ${
                isFastTrackEligible
                  ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]'
                  : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
              }`}
            >
              <div className="flex items-center space-x-2 font-semibold mb-1">
                <Zap className={`w-4 h-4 ${isFastTrackEligible ? 'text-[#F59E0B]' : 'text-[var(--color-text-muted)]'}`} />
                <span>4-Hour Fast-Track Protocol</span>
              </div>
              <p className="text-xs">
                Requests for <strong>Meal Insecurity &le; ₹2,000</strong> are automatically approved instantly with no committee wait.
              </p>
            </div>

            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="text-xs text-[var(--color-text-secondary)] font-medium block mb-1.5">
                  Relief Need
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[var(--color-surface-secondary)] border border-[var(--color-border)] rounded-md p-2.5 text-xs text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/40"
                >
                  <option value="MEAL_INSECURITY">Meal Insecurity &amp; Hostel Dining Relief (Fast-Track)</option>
                  <option value="STUDY_MATERIAL">Textbooks, Lab Materials &amp; Stationery</option>
                  <option value="MEDICAL_URGENT">Urgent Prescription / Health Center Relief</option>
                  <option value="TRANSIT_COMMUTE">Commuter Transit &amp; Emergency Travel</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-[var(--color-text-secondary)] font-medium block mb-1.5">
                  Amount Requested (₹)
                </label>
                <input
                  type="number"
                  step="50"
                  max="5000"
                  min="100"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-[var(--color-surface-secondary)] border border-[var(--color-border)] rounded-md p-2.5 text-xs text-[var(--color-text-primary)] font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/40"
                />
              </div>

              <div>
                <label className="text-xs text-[var(--color-text-secondary)] font-medium block mb-1.5">
                  Funding Escrow Pool
                </label>
                <select
                  value={selectedPoolId}
                  onChange={(e) => setSelectedPoolId(e.target.value)}
                  className="w-full bg-[var(--color-surface-secondary)] border border-[var(--color-border)] rounded-md p-2.5 text-xs text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/40"
                >
                  {pools.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Avail: ₹{Number(p.available_balance).toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-[var(--color-text-secondary)] font-medium block mb-1.5">
                  Confidential Justification
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share brief context regarding the sudden gap (treated with strict confidentiality)..."
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                  className="w-full bg-[var(--color-surface-secondary)] border border-[var(--color-border)] rounded-md p-2.5 text-xs text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/40"
                />
              </div>

              {/* Single Primary CTA Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-medium text-sm rounded-md shadow-sm transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {submitting ? (
                  <span>Processing Request...</span>
                ) : isFastTrackEligible ? (
                  <>
                    <Zap className="w-4 h-4 text-[#F59E0B]" />
                    <span>Apply &amp; Disburse Instant Voucher</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Relief Request (4h SLA)</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Past Requests History Card */}
          <div className="bg-[var(--color-surface-primary)] p-5 rounded-xl border border-[var(--color-border)] shadow-sm space-y-3">
            <h3 className="text-sm font-semibold text-[var(--color-text-primary)] flex items-center space-x-2 border-b border-[var(--color-border)] pb-2">
              <Clock className="w-4 h-4 text-[#3B82F6]" />
              <span>My Relief Requests History</span>
            </h3>
            {requests.length === 0 ? (
              <p className="text-xs text-[var(--color-text-muted)] py-3 text-center">No grant requests logged yet.</p>
            ) : (
              <div className="space-y-2">
                {requests.map((r) => (
                  <div key={r.id} className="p-3 bg-[var(--color-surface-secondary)]/50 rounded-lg border border-[var(--color-border)] text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--color-text-primary)]">
                        ₹{r.amount_requested} &bull; {r.category.replace('_', ' ')}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-sm text-[10px] font-medium border ${
                          r.status === 'DISBURSED'
                            ? 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/30'
                            : r.status === 'REJECTED'
                            ? 'bg-[#F43F5E]/10 text-[#F43F5E] border-[#F43F5E]/30'
                            : 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30'
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--color-text-secondary)] flex justify-between">
                      <span>Pool: {r.pool_name}</span>
                      <span>{new Date(r.created_at).toLocaleDateString()}</span>
                    </div>
                    {r.voucher_code && (
                      <div className="text-[11px] font-mono text-[#10B981] pt-1 border-t border-[var(--color-border)]">
                        Voucher Issued: {r.voucher_code} (Bal: ₹{r.voucher_balance})
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Digital Voucher Wallet */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[var(--color-surface-primary)] p-6 rounded-xl border border-[var(--color-border)] shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <h3 className="text-base font-semibold text-[var(--color-text-primary)] flex items-center space-x-2">
                <CreditCard className="w-4 h-4 text-[#3B82F6]" />
                <span>Closed-Loop Campus Digital Vouchers</span>
              </h3>
              <span className="text-xs text-[var(--color-text-secondary)] font-mono">
                {vouchers.filter((v) => v.status === 'ACTIVE').length} Active Vouchers
              </span>
            </div>

            {vouchers.length === 0 ? (
              <div className="py-12 text-center text-[var(--color-text-muted)] space-y-2">
                <CreditCard className="w-10 h-10 text-[var(--color-text-muted)] mx-auto opacity-50" />
                <p className="text-sm">No vouchers currently active in your wallet.</p>
                <p className="text-xs">Apply for emergency relief on the left to receive a voucher.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {vouchers.map((v) => {
                  const isActive = v.status === 'ACTIVE';

                  return (
                    <div
                      key={v.id}
                      className={`p-5 rounded-xl border transition-all ${
                        isActive
                          ? 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] shadow-sm hover:shadow-[var(--shadow-clay)]'
                          : 'bg-[var(--color-surface-secondary)]/40 border-[var(--color-border)] opacity-60'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row items-center justify-between gap-5">
                        {/* QR Box */}
                        <div className="bg-white p-3 rounded-lg shadow-sm text-slate-900 flex flex-col items-center shrink-0">
                          <QrCode className="w-20 h-20" />
                          <span className="font-mono text-[10px] font-bold mt-1 tracking-wider text-slate-800">
                            {v.voucher_code}
                          </span>
                        </div>

                        {/* Details */}
                        <div className="flex-1 space-y-2 text-center md:text-left">
                          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                            <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/30">
                              {v.vendor_category.replace('_', ' ')}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold border ${
                                isActive
                                  ? 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/30'
                                  : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)] border-[var(--color-border)]'
                              }`}
                            >
                              {v.status}
                            </span>
                          </div>

                          <div className="space-y-0.5">
                            <div className="flex items-baseline justify-center md:justify-start space-x-2">
                              <span className="text-2xl font-bold font-mono text-[var(--color-text-primary)] tabular-nums">
                                ₹{v.remaining_balance.toLocaleString('en-IN')}
                              </span>
                              <span className="text-xs text-[var(--color-text-muted)] font-mono">
                                / ₹{v.initial_value.toLocaleString('en-IN')} initial
                              </span>
                            </div>
                            <p className="text-xs text-[var(--color-text-secondary)]">
                              Restricted to registered campus merchants • No ATM/Cash withdrawal
                            </p>
                          </div>

                          <div className="text-[11px] text-[var(--color-text-muted)] font-mono">
                            Expires: {new Date(v.expires_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
