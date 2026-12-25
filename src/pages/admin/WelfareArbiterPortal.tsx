import React, { useState, useEffect } from 'react';
import {
  HeartHandshake,
  ShieldAlert,
  ShieldCheck,
  CreditCard,
  QrCode,
  DollarSign,
  Coffee,
  BookOpen,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  Eye,
  Sliders,
  Sparkles,
  Award,
  Calendar,
  X,
  Check,
  Send,
  Zap,
  Building2,
  Receipt
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function WelfareArbiterPortal() {
  const { user, token: authContextToken } = useAuth();
  const { showToast } = useToast();

  const getAuthToken = () => authContextToken || localStorage.getItem('academia_x_token') || localStorage.getItem('token') || '';

  const [activeTab, setActiveTab] = useState<'queue' | 'pos' | 'pools'>('queue');
  const [loading, setLoading] = useState(true);

  // Global Stats
  const [stats, setStats] = useState<any>({
    totalPoolFund: 0,
    availablePoolFund: 0,
    disbursedPoolFund: 0,
    totalRequests: 0,
    disbursedGrants: 0,
    pendingTriageQueue: 0,
    fastTrackAutomatedGrants: 0,
    vouchersIssued: 0,
    activeVoucherLiability: 0,
  });

  // Tab 1: Queue State
  const [queue, setQueue] = useState<any[]>([]);
  const [queueFilter, setQueueFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrant, setSelectedGrant] = useState<any | null>(null);
  const [adjudicateModalOpen, setAdjudicateModalOpen] = useState(false);
  const [adjudicateAction, setAdjudicateAction] = useState<'APPROVE' | 'REJECT'>('APPROVE');
  const [adjudicateCategory, setAdjudicateCategory] = useState('CAMPUS_DINING');
  const [adjudicateAmount, setAdjudicateAmount] = useState('');
  const [adjudicateExpiryDays, setAdjudicateExpiryDays] = useState('14');
  const [adjudicateReason, setAdjudicateReason] = useState('');
  const [submittingAdjudicate, setSubmittingAdjudicate] = useState(false);

  // Tab 2: Merchant POS State
  const [posVoucherCode, setPosVoucherCode] = useState('AX-MEAL-89B20F');
  const [posMerchantCategory, setPosMerchantCategory] = useState('CAMPUS_DINING');
  const [posVerifiedVoucher, setPosVerifiedVoucher] = useState<any | null>(null);
  const [posRedeemAmount, setPosRedeemAmount] = useState('');
  const [posVerifying, setPosVerifying] = useState(false);
  const [posRedeeming, setPosRedeeming] = useState(false);
  const [posReceipt, setPosReceipt] = useState<any | null>(null);

  // Tab 3: Aid Pools & Donor Impact
  const [pools, setPools] = useState<any[]>([]);
  const [selectedPoolId, setSelectedPoolId] = useState<string>('pool-01');
  const [poolImpact, setPoolImpact] = useState<any | null>(null);
  const [createPoolModalOpen, setCreatePoolModalOpen] = useState(false);
  const [newPoolName, setNewPoolName] = useState('');
  const [newPoolAmount, setNewPoolAmount] = useState('50000');
  const [newPoolSponsor, setNewPoolSponsor] = useState('');
  const [creatingPool, setCreatingPool] = useState(false);

  // Fetch Stats & Queue
  const fetchStats = async () => {
    try {
      const res = await fetch('/api/welfare/stats', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to load welfare stats:', err);
    }
  };

  const fetchQueue = async () => {
    try {
      const res = await fetch('/api/welfare/grants/queue', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setQueue(data.queue);
      }
    } catch (err) {
      console.error('Failed to load grants queue:', err);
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
      console.error('Failed to load aid pools:', err);
    }
  };

  const fetchPoolImpact = async (poolId: string) => {
    try {
      const res = await fetch(`/api/welfare/donors/${poolId}/impact`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setPoolImpact(data);
      }
    } catch (err) {
      console.error('Failed to load donor impact:', err);
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchQueue(), fetchPools()]);
      if (selectedPoolId) {
        await fetchPoolImpact(selectedPoolId);
      }
      setLoading(false);
    };
    loadAll();
  }, [authContextToken]);

  // Handle POS Verify
  const handleVerifyVoucher = async () => {
    if (!posVoucherCode) {
      showToast('error', 'Please enter a voucher code');
      return;
    }
    setPosVerifying(true);
    setPosVerifiedVoucher(null);
    setPosReceipt(null);
    try {
      const res = await fetch(`/api/welfare/vouchers/verify/${posVoucherCode.trim()}`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setPosVerifiedVoucher(data.voucher);
        setPosRedeemAmount(Math.min(data.voucher.remaining_balance, 500).toString());
        showToast('success', `Voucher valid! Balance: ₹${data.voucher.remaining_balance}`);
      } else {
        showToast('error', data.error || 'Voucher not found or invalid');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setPosVerifying(false);
    }
  };

  // Handle POS Redeem
  const handleRedeemVoucher = async () => {
    if (!posVoucherCode || !posRedeemAmount) {
      showToast('error', 'Please enter redemption amount');
      return;
    }
    setPosRedeeming(true);
    try {
      const res = await fetch('/api/welfare/vouchers/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({
          voucher_code: posVoucherCode.trim(),
          amount: parseFloat(posRedeemAmount),
          merchant_id: `POS-TERMINAL-${posMerchantCategory}`,
          vendor_category: posMerchantCategory,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setPosReceipt({
          redemptionId: data.redemptionId,
          amountRedeemed: data.amountRedeemed,
          newRemainingBalance: data.newRemainingBalance,
          merchantId: data.merchantId,
          timestamp: new Date().toISOString(),
          voucherCode: posVoucherCode,
        });
        showToast('success', data.message);
        if (posVerifiedVoucher) {
          setPosVerifiedVoucher({
            ...posVerifiedVoucher,
            remaining_balance: data.newRemainingBalance,
          });
        }
        await Promise.all([fetchStats(), fetchQueue()]);
      } else {
        showToast('error', data.error || 'Redemption rejected');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setPosRedeeming(false);
    }
  };

  // Handle Adjudicate
  const handleAdjudicateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGrant) return;
    setSubmittingAdjudicate(true);
    try {
      const res = await fetch(`/api/welfare/grants/${selectedGrant.id}/adjudicate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({
          action: adjudicateAction,
          vendorCategory: adjudicateCategory,
          disbursedAmount: adjudicateAmount ? parseFloat(adjudicateAmount) : selectedGrant.amount_requested,
          expiryDays: parseInt(adjudicateExpiryDays),
          rejectionReason: adjudicateReason,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', data.message);
        setAdjudicateModalOpen(false);
        setSelectedGrant(null);
        await Promise.all([fetchStats(), fetchQueue(), fetchPools()]);
      } else {
        showToast('error', data.error || 'Adjudication failed');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setSubmittingAdjudicate(false);
    }
  };

  // Handle Create Pool
  const handleCreatePool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPoolName || !newPoolAmount) {
      showToast('error', 'Please fill pool name and initial amount');
      return;
    }
    setCreatingPool(true);
    try {
      const res = await fetch('/api/welfare/pools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({
          name: newPoolName,
          amount: parseFloat(newPoolAmount),
          sponsor_contact: newPoolSponsor || null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'Micro-aid escrow pool established');
        setCreatePoolModalOpen(false);
        setNewPoolName('');
        await Promise.all([fetchStats(), fetchPools()]);
      } else {
        showToast('error', data.error || 'Failed to create pool');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setCreatingPool(false);
    }
  };

  // Filtered Queue
  const filteredQueue = queue.filter((item) => {
    const matchesFilter = queueFilter === 'ALL' || item.status === queueFilter;
    const matchesSearch =
      item.student_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.enrollment_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* Top Banner Header */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Student Welfare Micro-Grant &amp; Campus Voucher Arbiter
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Emergency student relief via 4-hour fast-track auto-approval, alumni escrow micro-pools, and closed-loop digital dining/book vouchers.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                fetchStats();
                fetchQueue();
                fetchPools();
                showToast('info', 'Refreshed welfare queue & pool balances');
              }}
              className="h-10 px-4 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium shadow-sm transition-colors flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh Queue</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 pt-3 border-t border-[var(--color-border)] overflow-x-auto">
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'queue'
                ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            <Clock className="w-4 h-4 text-[#3B82F6]" />
            <span>Triage Queue &amp; 4h SLA</span>
            {stats.pendingTriageQueue > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-mono bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30 rounded-sm font-semibold">
                {stats.pendingTriageQueue} Pending
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('pos')}
            className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'pos'
                ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            <CreditCard className="w-4 h-4 text-[#10B981]" />
            <span>Merchant POS Terminal Register</span>
          </button>
          <button
            onClick={() => setActiveTab('pools')}
            className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'pools'
                ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            <Building2 className="w-4 h-4 text-[#F59E0B]" />
            <span>Micro-Aid Escrow &amp; Donor Impact</span>
          </button>
        </div>
      </div>

      {/* Global Metrics Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
            <span>Total Escrow Reserves</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">
            ₹{Number(stats.totalPoolFund).toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-500 mt-1">Available: ₹{Number(stats.availablePoolFund).toLocaleString('en-IN')}</div>
        </div>

        <div className="bg-slate-900/60 p-4 rounded-xl border border-emerald-900/40 shadow-sm">
          <div className="flex items-center justify-between text-emerald-400 text-xs font-semibold uppercase">
            <span>Relief Disbursed</span>
            <HeartHandshake className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-2">
            ₹{Number(stats.disbursedPoolFund).toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-emerald-300/80 mt-1">{stats.disbursedGrants} student beneficiaries</div>
        </div>

        <div className="bg-slate-900/60 p-4 rounded-xl border border-amber-900/40 shadow-sm">
          <div className="flex items-center justify-between text-amber-400 text-xs font-semibold uppercase">
            <span>Pending Triage</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-2">{stats.pendingTriageQueue}</div>
          <div className="text-xs text-amber-300/80 mt-1">4-hour statutory SLA</div>
        </div>

        <div className="bg-slate-900/60 p-4 rounded-xl border border-indigo-900/40 shadow-sm">
          <div className="flex items-center justify-between text-indigo-400 text-xs font-semibold uppercase">
            <span>Fast-Track Auto Grants</span>
            <Zap className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-indigo-400 mt-2">{stats.fastTrackAutomatedGrants}</div>
          <div className="text-xs text-indigo-300/80 mt-1">0-wait automated approvals</div>
        </div>

        <div className="bg-slate-900/60 p-4 rounded-xl border border-sky-900/40 shadow-sm">
          <div className="flex items-center justify-between text-sky-400 text-xs font-semibold uppercase">
            <span>Active Voucher Balance</span>
            <CreditCard className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-sky-400 mt-2">
            ₹{Number(stats.activeVoucherLiability).toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-400 mt-1">Across campus merchants</div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: WELFARE ARBITER TRIAGE QUEUE & 4H SLA                              */}
      {/* ========================================================================= */}
      {activeTab === 'queue' && (
        <div className="space-y-6">
          {/* Controls: Search & Filter */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search applicant, enrollment, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
              {['ALL', 'SUBMITTED', 'DISBURSED', 'REJECTED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setQueueFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                    queueFilter === st
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Queue Table */}
          <div className="bg-slate-900/80 rounded-xl border border-slate-800 overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Student Applicant</th>
                    <th className="py-3 px-4">Category &amp; Amount</th>
                    <th className="py-3 px-4">Sponsor Aid Pool</th>
                    <th className="py-3 px-4">Justification</th>
                    <th className="py-3 px-4">SLA Countdown / Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredQueue.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No relief applications in queue matching the criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredQueue.map((item) => {
                      const isPending = item.status === 'SUBMITTED';
                      const isDisbursed = item.status === 'DISBURSED';
                      const isRejected = item.status === 'REJECTED';
                      const isFastTrack = item.supporting_doc_ref === 'SYSTEM_FAST_TRACK_ARBITER' || item.reviewer_id === 'SYSTEM_FAST_TRACK_ARBITER';

                      return (
                        <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-100">{item.student_name}</div>
                            <div className="text-xs text-slate-400">
                              {item.enrollment_id} &bull; {item.department}
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-100">
                              ₹{Number(item.amount_requested).toLocaleString('en-IN')}
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-semibold mt-0.5 px-2 py-0.5 rounded ${
                                item.category === 'MEAL_INSECURITY'
                                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                                  : item.category === 'MEDICAL_URGENT'
                                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                  : item.category === 'STUDY_MATERIAL'
                                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                                  : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                              }`}
                            >
                              {item.category === 'MEAL_INSECURITY' && <Coffee className="w-3 h-3" />}
                              {item.category === 'STUDY_MATERIAL' && <BookOpen className="w-3 h-3" />}
                              {item.category.replace('_', ' ')}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-xs">
                            <div className="text-slate-200 font-medium">{item.pool_name}</div>
                            <div className="text-slate-500">
                              Avail: ₹{Number(item.pool_available_balance).toLocaleString('en-IN')}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 max-w-xs">
                            <p className="text-xs text-slate-300 line-clamp-2" title={item.justification}>
                              {item.justification}
                            </p>
                          </td>

                          <td className="py-3.5 px-4">
                            {isPending ? (
                              <div>
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold rounded-full border ${
                                    item.isSlaBreached
                                      ? 'bg-red-500/20 text-red-300 border-red-500/40'
                                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                  }`}
                                >
                                  <Clock className="w-3 h-3" />
                                  {item.isSlaBreached ? 'SLA BREACHED' : `${item.slaRemainingHours}h SLA remaining`}
                                </span>
                                <div className="text-[11px] text-slate-400 mt-1">
                                  Elapsed: {item.elapsedHours} hrs
                                </div>
                              </div>
                            ) : isDisbursed ? (
                              <div>
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                  <CheckCircle2 className="w-3 h-3" /> DISBURSED
                                </span>
                                {isFastTrack && (
                                  <div className="text-[10px] text-emerald-400 font-bold mt-1 flex items-center gap-1">
                                    <Zap className="w-3 h-3 text-amber-400" /> Fast-Track Auto Approved
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold rounded-full bg-red-500/20 text-red-300 border border-red-500/40">
                                <X className="w-3 h-3" /> REJECTED
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            {isPending ? (
                              <button
                                onClick={() => {
                                  setSelectedGrant(item);
                                  setAdjudicateAmount(item.amount_requested.toString());
                                  setAdjudicateCategory(
                                    item.category === 'MEAL_INSECURITY'
                                      ? 'CAMPUS_DINING'
                                      : item.category === 'STUDY_MATERIAL'
                                      ? 'BOOKSTORE'
                                      : 'HEALTH_CENTER'
                                  );
                                  setAdjudicateModalOpen(true);
                                }}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg transition-all shadow"
                              >
                                Adjudicate
                              </button>
                            ) : (
                              <span className="text-xs text-slate-500">Processed</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: MERCHANT POS TERMINAL REGISTER                                     */}
      {/* ========================================================================= */}
      {activeTab === 'pos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Cashier POS Terminal Form */}
          <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-sky-400" />
                <h3 className="text-base font-bold text-white">Campus Cashier POS Register</h3>
              </div>
              <span className="px-2.5 py-0.5 bg-sky-500/20 text-sky-300 text-xs font-semibold rounded-full border border-sky-500/30">
                Closed-Loop Terminal
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase text-slate-400 block mb-1">
                  Merchant Terminal Category
                </label>
                <select
                  value={posMerchantCategory}
                  onChange={(e) => setPosMerchantCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-500"
                >
                  <option value="CAMPUS_DINING">Campus Dining (Central Mess / Canteen)</option>
                  <option value="BOOKSTORE">Campus Cooperative Bookstore</option>
                  <option value="HEALTH_CENTER">University Health Center &amp; Pharmacy</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-slate-400 block mb-1">
                  Scan QR / Voucher Token Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. AX-MEAL-89B20F"
                    value={posVoucherCode}
                    onChange={(e) => setPosVoucherCode(e.target.value)}
                    className="w-full font-mono bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyVoucher}
                    disabled={posVerifying}
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm rounded-lg transition-all disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Search className="w-4 h-4" /> Verify
                  </button>
                </div>
              </div>

              {/* Verified Voucher Card */}
              {posVerifiedVoucher && (
                <div className="p-4 bg-slate-950 rounded-xl border border-sky-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-400">Beneficiary Student</div>
                      <div className="font-bold text-slate-100">{posVerifiedVoucher.student_name}</div>
                      <div className="text-xs text-slate-500">{posVerifiedVoucher.enrollment_id}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Remaining Balance</div>
                      <div className="text-xl font-extrabold text-emerald-400">
                        ₹{posVerifiedVoucher.remaining_balance.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800 text-slate-400">
                    <div>
                      Category: <strong className="text-white">{posVerifiedVoucher.vendor_category}</strong>
                    </div>
                    <div>
                      Expires: {new Date(posVerifiedVoucher.expires_at).toLocaleDateString()}
                    </div>
                  </div>

                  {/* Redemption input */}
                  <div className="pt-2">
                    <label className="text-xs font-semibold uppercase text-slate-400 block mb-1">
                      Amount to Charge (₹)
                    </label>
                    <input
                      type="number"
                      step="1"
                      value={posRedeemAmount}
                      onChange={(e) => setPosRedeemAmount(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm text-white font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleRedeemVoucher}
                    disabled={posRedeeming}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-lg shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {posRedeeming ? 'Processing...' : `Confirm & Charge ₹${posRedeemAmount}`}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* POS Terminal Live Receipt Preview */}
          <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-base font-bold text-white">POS Transaction Receipt</h3>
                </div>
                <span className="text-xs text-slate-500">Live Escrow Debit</span>
              </div>

              {posReceipt ? (
                <div className="bg-slate-950 p-5 rounded-xl border border-emerald-500/50 space-y-4 font-mono text-xs text-slate-300">
                  <div className="text-center pb-3 border-b border-dashed border-slate-800">
                    <div className="text-sm font-bold text-white uppercase tracking-wider">
                      AcademiaX Campus Closed-Loop Escrow
                    </div>
                    <div className="text-slate-400 mt-1">Transaction Ref: {posReceipt.redemptionId}</div>
                    <div className="text-slate-500">{new Date(posReceipt.timestamp).toLocaleString()}</div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Voucher Code:</span>
                      <span className="font-bold text-white">{posReceipt.voucherCode}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Terminal ID:</span>
                      <span>{posReceipt.merchantId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Charged Amount:</span>
                      <span className="text-emerald-400 font-bold">₹{posReceipt.amountRedeemed.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">New Available Balance:</span>
                      <span className="text-white font-bold">₹{posReceipt.newRemainingBalance.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="text-center pt-3 border-t border-dashed border-slate-800 text-slate-500 text-[11px]">
                    Non-transferable closed-loop voucher. Donor escrow verified.
                  </div>
                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-slate-950/60 rounded-xl border border-slate-800 text-slate-500">
                  <Receipt className="w-12 h-12 text-slate-700 mb-2" />
                  <p className="text-sm">No transaction processed in this session.</p>
                  <p className="text-xs text-slate-600 mt-1">Verify a voucher code on the left to charge.</p>
                </div>
              )}
            </div>

            <div className="pt-4 text-xs text-slate-500">
              Closed-loop protocol guarantees student vouchers cannot be redeemed for cash or unauthorized merchandise.
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MICRO-AID ESCROW POOLS & DONOR IMPACT                             */}
      {/* ========================================================================= */}
      {activeTab === 'pools' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Alumni &amp; Institutional Micro-Aid Escrow Pools</h2>
              <p className="text-xs text-slate-400">
                Transparent donor escrow ledgers empowering emergency grants with zero bureaucratic delays.
              </p>
            </div>
            <button
              onClick={() => setCreatePoolModalOpen(true)}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-medium text-sm rounded-xl transition-all flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" /> Establish Aid Pool
            </button>
          </div>

          {/* Pools Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {pools.map((p) => {
              const isSelected = selectedPoolId === p.id;
              const percentUsed = p.total_donated > 0 ? ((p.total_disbursed / p.total_donated) * 100).toFixed(0) : '0';

              return (
                <div
                  key={p.id}
                  onClick={() => {
                    setSelectedPoolId(p.id);
                    fetchPoolImpact(p.id);
                  }}
                  className={`p-5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 border-teal-500 shadow-xl'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-teal-400 font-bold uppercase">Escrow Pool</span>
                    {isSelected && (
                      <span className="px-2 py-0.5 bg-teal-500/20 text-teal-300 text-[10px] font-bold rounded-full border border-teal-500/40">
                        Selected
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-100 text-base mt-2 line-clamp-1">{p.name}</h3>
                  <div className="text-xs text-slate-400 mt-0.5">{p.sponsor_contact || 'Campus Escrow'}</div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-500">Available</div>
                      <div className="text-lg font-extrabold text-emerald-400">
                        ₹{Number(p.available_balance).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500">Total Donated</div>
                      <div className="text-sm font-semibold text-slate-300">
                        ₹{Number(p.total_donated).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-teal-500 h-full" style={{ width: `${Math.min(100, Number(percentUsed))}%` }} />
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 flex justify-between">
                      <span>{p.beneficiaries_count || 0} students supported</span>
                      <span>{percentUsed}% disbursed</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Donor Impact Details */}
          {poolImpact && (
            <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-6 shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 gap-4">
                <div>
                  <div className="text-xs uppercase text-teal-400 font-bold tracking-wider">
                    Anonymized Donor Transparency Report
                  </div>
                  <h3 className="text-xl font-bold text-white mt-1">{poolImpact.pool.name}</h3>
                  <div className="text-xs text-slate-400 mt-0.5">Sponsor: {poolImpact.pool.sponsor_contact}</div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
                    <span className="text-slate-400">Average Turnaround:</span>{' '}
                    <strong className="text-emerald-400">{poolImpact.metrics.avgTurnaroundHours} Hours</strong> (SLA &lt; 4h)
                  </div>
                  <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
                    <span className="text-slate-400">Beneficiaries:</span>{' '}
                    <strong className="text-white">{poolImpact.metrics.beneficiariesCount}</strong>
                  </div>
                </div>
              </div>

              {/* Anonymized Grants List */}
              <div>
                <h4 className="text-sm font-bold text-slate-200 mb-3">Itemized Emergency Grants Funded</h4>
                <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider border-b border-slate-800">
                      <tr>
                        <th className="py-2.5 px-4">Anonymized Beneficiary</th>
                        <th className="py-2.5 px-4">Department &amp; Sem</th>
                        <th className="py-2.5 px-4">Relief Category</th>
                        <th className="py-2.5 px-4">Disbursed Date</th>
                        <th className="py-2.5 px-4 text-right">Funded Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {poolImpact.anonymizedGrants.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-slate-500">
                            No disbursed grants recorded for this pool yet.
                          </td>
                        </tr>
                      ) : (
                        poolImpact.anonymizedGrants.map((g: any) => (
                          <tr key={g.id} className="hover:bg-slate-900/40">
                            <td className="py-2.5 px-4 font-mono font-medium text-slate-200">{g.anonymized_name}</td>
                            <td className="py-2.5 px-4 text-slate-400">
                              {g.department} (Sem {g.semester})
                            </td>
                            <td className="py-2.5 px-4">
                              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-teal-500/20 text-teal-300">
                                {g.category}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-slate-400">
                              {new Date(g.disbursed_at).toLocaleDateString()}
                            </td>
                            <td className="py-2.5 px-4 text-right font-bold text-emerald-400">
                              ₹{g.amount_requested.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADJUDICATE GRANT REQUEST                                           */}
      {/* ========================================================================= */}
      {adjudicateModalOpen && selectedGrant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 bg-[var(--color-surface-primary)]">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-emerald-500" /> Adjudicate Emergency Relief Request
              </h3>
              <button
                onClick={() => setAdjudicateModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdjudicateSubmit} className="p-6 space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1 text-xs">
                <div className="text-slate-400">
                  Applicant: <strong className="text-white">{selectedGrant.student_name}</strong> ({selectedGrant.enrollment_id})
                </div>
                <div className="text-slate-400">
                  Category: <strong className="text-white">{selectedGrant.category}</strong>
                </div>
                <div className="text-slate-400">
                  Requested: <strong className="text-emerald-400">₹{selectedGrant.amount_requested}</strong>
                </div>
                <div className="text-slate-300 pt-1 border-t border-slate-800/80">
                  <em>&ldquo;{selectedGrant.justification}&rdquo;</em>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">Action</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjudicateAction('APPROVE')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      adjudicateAction === 'APPROVE'
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-slate-950 text-slate-400 border border-slate-800'
                    }`}
                  >
                    Approve &amp; Disburse
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjudicateAction('REJECT')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      adjudicateAction === 'REJECT'
                        ? 'bg-red-600 text-white shadow'
                        : 'bg-slate-950 text-slate-400 border border-slate-800'
                    }`}
                  >
                    Reject Request
                  </button>
                </div>
              </div>

              {adjudicateAction === 'APPROVE' ? (
                <>
                  <div>
                    <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                      Approved Disbursed Amount (₹)
                    </label>
                    <input
                      type="number"
                      step="50"
                      value={adjudicateAmount}
                      onChange={(e) => setAdjudicateAmount(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                      Locked Vendor Category
                    </label>
                    <select
                      value={adjudicateCategory}
                      onChange={(e) => setAdjudicateCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                    >
                      <option value="CAMPUS_DINING">Campus Dining (Mess &amp; Canteens)</option>
                      <option value="BOOKSTORE">University Cooperative Bookstore</option>
                      <option value="HEALTH_CENTER">Campus Clinic &amp; Pharmacy</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                      Voucher Expiry (Days)
                    </label>
                    <input
                      type="number"
                      value={adjudicateExpiryDays}
                      onChange={(e) => setAdjudicateExpiryDays(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                    Rejection Reason
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Provide explanatory feedback for student records..."
                    value={adjudicateReason}
                    onChange={(e) => setAdjudicateReason(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setAdjudicateModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-sm rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAdjudicate}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-lg shadow-lg disabled:opacity-50"
                >
                  {submittingAdjudicate ? 'Executing...' : 'Confirm Adjudication'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ESTABLISH AID POOL                                                 */}
      {/* ========================================================================= */}
      {createPoolModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 bg-[var(--color-surface-primary)]">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-teal-400" /> Establish Micro-Aid Escrow Pool
              </h3>
              <button
                onClick={() => setCreatePoolModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePool} className="p-6 space-y-4">
              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">Pool Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Class of 2012 Emergency Book &amp; Supplies Fund"
                  value={newPoolName}
                  onChange={(e) => setNewPoolName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                  Initial Escrow Contribution (₹)
                </label>
                <input
                  type="number"
                  required
                  value={newPoolAmount}
                  onChange={(e) => setNewPoolAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                  Donor / Sponsor Contact
                </label>
                <input
                  type="email"
                  placeholder="e.g. alumni-lead@domain.com"
                  value={newPoolSponsor}
                  onChange={(e) => setNewPoolSponsor(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreatePoolModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-sm rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingPool}
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm rounded-lg shadow-lg disabled:opacity-50"
                >
                  {creatingPool ? 'Creating...' : 'Establish Pool'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export default WelfareArbiterPortal;
