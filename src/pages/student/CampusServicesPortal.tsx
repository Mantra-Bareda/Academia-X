import React, { useState, useEffect } from 'react';
import {
  Home,
  Coffee,
  BookOpen,
  Bus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  RefreshCw,
  Search,
  MapPin,
  Phone,
  ShieldCheck,
  Calendar,
  X,
  Sparkles,
  Wifi,
  Zap,
  Wrench,
  Bed,
  Users,
  Compass,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

function parseAmenities(raw: string | undefined | null): string[] {
  if (!raw) return [];
  if (raw.trim().startsWith('[')) {
    try {
      return JSON.parse(raw);
    } catch {
      // fallback
    }
  }
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}

export function CampusServicesPortal() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'hostel' | 'mess' | 'library' | 'transport'>('hostel');
  const [loading, setLoading] = useState<boolean>(true);

  // 1. Hostel State
  const [hostelData, setHostelData] = useState<any>(null);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketCategory, setTicketCategory] = useState<'ELECTRICAL' | 'PLUMBING' | 'WIFI' | 'FURNITURE' | 'HOUSEKEEPING'>('WIFI');
  const [ticketUrgency, setTicketUrgency] = useState<'STANDARD' | 'IMMEDIATE'>('STANDARD');
  const [ticketDescription, setTicketDescription] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);

  // 2. Mess State
  const [messMenu, setMessMenu] = useState<any[]>([]);
  const [selectedDay, setSelectedDay] = useState<string>('MONDAY');
  const [rebates, setRebates] = useState<any[]>([]);
  const [rebateModalOpen, setRebateModalOpen] = useState(false);
  const [rebateStart, setRebateStart] = useState('');
  const [rebateEnd, setRebateEnd] = useState('');
  const [rebateReason, setRebateReason] = useState('');
  const [submittingRebate, setSubmittingRebate] = useState(false);

  // 3. Library State
  const [books, setBooks] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [borrowings, setBorrowings] = useState<any[]>([]);
  const [borrowingActionId, setBorrowingActionId] = useState<string | null>(null);

  // 4. Transport State
  const [routes, setRoutes] = useState<any[]>([]);
  const [busPass, setBusPass] = useState<any>(null);

  // Helper to get token
  const getAuthToken = () => localStorage.getItem('academia_x_token') || localStorage.getItem('token') || '';

  // Fetch student hostel details
  const fetchHostel = async () => {
    try {
      const token = getAuthToken();
      const res = await fetch('/api/campus-services/hostel/my-allocation', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setHostelData(data);
      }
    } catch (err) {
      console.error('Failed to load hostel data', err);
    }
  };

  // Fetch mess menu and rebates
  const fetchMess = async (day = selectedDay) => {
    try {
      const token = getAuthToken();
      const menuRes = await fetch(`/api/campus-services/mess/menu?day=${day}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const menuData = await menuRes.json();
      if (menuData.success) setMessMenu(menuData.menu);

      const rebateRes = await fetch('/api/campus-services/mess/my-rebates', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const rebateData = await rebateRes.json();
      if (rebateData.success) setRebates(rebateData.rebates);
    } catch (err) {
      console.error('Failed to load mess data', err);
    }
  };

  // Fetch library books and borrowings
  const fetchLibrary = async () => {
    try {
      const token = getAuthToken();
      const catRes = await fetch(`/api/campus-services/library/catalog?q=${encodeURIComponent(searchQuery)}&department=${deptFilter}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const catData = await catRes.json();
      if (catData.success) setBooks(catData.books);

      const borRes = await fetch('/api/campus-services/library/my-borrowings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const borData = await borRes.json();
      if (borData.success) setBorrowings(borData.borrowings);
    } catch (err) {
      console.error('Failed to load library data', err);
    }
  };

  // Fetch transport routes and bus pass
  const fetchTransport = async () => {
    try {
      const token = getAuthToken();
      const rRes = await fetch('/api/campus-services/transport/routes', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const rData = await rRes.json();
      if (rData.success) setRoutes(rData.routes);

      const pRes = await fetch('/api/campus-services/transport/my-pass', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const pData = await pRes.json();
      if (pData.success && pData.hasPass) setBusPass(pData.pass);
    } catch (err) {
      console.error('Failed to load transport data', err);
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchHostel(), fetchMess(selectedDay), fetchLibrary(), fetchTransport()]).finally(() => {
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    fetchMess(selectedDay);
  }, [selectedDay]);

  useEffect(() => {
    fetchLibrary();
  }, [searchQuery, deptFilter]);

  // Submit maintenance grievance
  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketDescription.trim()) {
      showToast('Please provide a ticket description', 'error');
      return;
    }
    setSubmittingTicket(true);
    try {
      const token = getAuthToken();
      const res = await fetch('/api/campus-services/hostel/maintenance/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          category: ticketCategory,
          urgency: ticketUrgency,
          description: ticketDescription,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setTicketModalOpen(false);
        setTicketDescription('');
        fetchHostel();
      } else {
        showToast(data.message || 'Failed to submit grievance', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Network error', 'error');
    } finally {
      setSubmittingTicket(false);
    }
  };

  // Submit mess rebate
  const handleSubmitRebate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rebateStart || !rebateEnd || !rebateReason.trim()) {
      showToast('Please fill all dates and reason', 'error');
      return;
    }
    setSubmittingRebate(true);
    try {
      const token = getAuthToken();
      const res = await fetch('/api/campus-services/mess/rebate/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          startDate: rebateStart,
          endDate: rebateEnd,
          reason: rebateReason,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setRebateModalOpen(false);
        setRebateStart('');
        setRebateEnd('');
        setRebateReason('');
        fetchMess();
      } else {
        showToast(data.message || 'Failed to apply for rebate', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Network error', 'error');
    } finally {
      setSubmittingRebate(false);
    }
  };

  // Borrow a book
  const handleBorrowBook = async (bookId: string, title: string) => {
    setBorrowingActionId(bookId);
    try {
      const token = getAuthToken();
      const res = await fetch('/api/campus-services/library/borrow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookId }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchLibrary();
      } else {
        showToast(data.message || 'Could not borrow book', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Network error', 'error');
    } finally {
      setBorrowingActionId(null);
    }
  };

  // Renew a loan
  const handleRenewLoan = async (borrowingId: string) => {
    setBorrowingActionId(borrowingId);
    try {
      const token = getAuthToken();
      const res = await fetch('/api/campus-services/library/renew', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ borrowingId }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchLibrary();
      } else {
        showToast(data.message || 'Renewal failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Network error', 'error');
    } finally {
      setBorrowingActionId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 text-xs font-bold rounded-md bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/30">
                Campus Life &amp; Facilities
              </span>
              <span className="text-xs text-[var(--color-text-secondary)] font-mono">
                Smart Amenities & Integrated Operations
              </span>
            </div>
            <h1 className="text-2xl font-bold font-mono text-[var(--color-text-primary)] mt-1">
              Campus Life & Facilities Hub
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Hostel allocations, rotating mess menus, automated fee rebates, digital library circulation, and live GPS bus tracking.
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center bg-[var(--color-surface-secondary)] p-1 rounded-xl border border-[var(--color-border)] self-start md:self-auto">
            <button
              onClick={() => setActiveTab('hostel')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                activeTab === 'hostel'
                  ? 'bg-[#3B82F6] text-black font-bold shadow'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Home className="h-4 w-4" />
              <span>Hostel & Rooms</span>
            </button>
            <button
              onClick={() => setActiveTab('mess')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                activeTab === 'mess'
                  ? 'bg-[#3B82F6] text-black font-bold shadow'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Coffee className="h-4 w-4" />
              <span>Mess & Rebates</span>
            </button>
            <button
              onClick={() => setActiveTab('library')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                activeTab === 'library'
                  ? 'bg-[#3B82F6] text-black font-bold shadow'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Library OPAC</span>
            </button>
            <button
              onClick={() => setActiveTab('transport')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                activeTab === 'transport'
                  ? 'bg-[#3B82F6] text-black font-bold shadow'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Bus className="h-4 w-4" />
              <span>Transport & GPS</span>
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 1. HOSTEL & ROOMS TAB */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'hostel' && (
        <div className="space-y-6">
          {hostelData?.allocated ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Room Card */}
              <div className="lg:col-span-2 bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-[#3B82F6]/10 border border-[#3B82F6]/30 rounded-xl text-[#3B82F6]">
                      <Bed className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold font-mono text-[var(--color-text-primary)]">
                        {hostelData.allocation.block_name}
                      </h2>
                      <div className="flex items-center space-x-2 text-xs text-[var(--color-text-secondary)] font-mono">
                        <span>Room {hostelData.allocation.room_number}</span>
                        <span>•</span>
                        <span>Floor {hostelData.allocation.floor_number}</span>
                        <span>•</span>
                        <span className="text-[#3B82F6] font-bold">Bed #{hostelData.allocation.bed_number}</span>
                      </div>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                    Active Resident
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
                    <div className="text-[10px] text-[var(--color-text-secondary)] font-mono uppercase">Room Type</div>
                    <div className="text-sm font-bold text-[var(--color-text-primary)] mt-0.5">{hostelData.allocation.room_type}</div>
                  </div>
                  <div className="p-3 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
                    <div className="text-[10px] text-[var(--color-text-secondary)] font-mono uppercase">Capacity</div>
                    <div className="text-sm font-bold text-[var(--color-text-primary)] mt-0.5">
                      {hostelData.allocation.occupied_beds} / {hostelData.allocation.capacity} Occupied
                    </div>
                  </div>
                  <div className="p-3 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
                    <div className="text-[10px] text-[var(--color-text-secondary)] font-mono uppercase">Semester Fee</div>
                    <div className="text-sm font-bold text-[#10B981] mt-0.5 font-mono">
                      ₹{hostelData.allocation.fee_per_semester?.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
                    <div className="text-[10px] text-[var(--color-text-secondary)] font-mono uppercase">Allocated On</div>
                    <div className="text-xs font-bold text-[var(--color-text-primary)] mt-1 font-mono">
                      {hostelData.allocation.allocated_at}
                    </div>
                  </div>
                </div>

                {/* Amenities */}
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase text-[var(--color-text-secondary)] mb-2">
                    Room Amenities & Inclusions
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {parseAmenities(hostelData.allocation.amenities).map((amenity: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 text-xs rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] font-mono flex items-center space-x-1"
                      >
                        <Zap className="h-3 w-3 text-[#10B981]" />
                        <span>{amenity}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Roommates */}
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase text-[var(--color-text-secondary)] mb-2 flex items-center space-x-1.5">
                    <Users className="h-3.5 w-3.5 text-[#3B82F6]" />
                    <span>Registered Roommates ({hostelData.roommates?.length || 0})</span>
                  </h3>
                  {hostelData.roommates && hostelData.roommates.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {hostelData.roommates.map((rm: any) => (
                        <div
                          key={rm.id}
                          className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-between"
                        >
                          <div>
                            <div className="text-xs font-bold text-[var(--color-text-primary)]">{rm.full_name}</div>
                            <div className="text-[11px] font-mono text-[var(--color-text-secondary)]">
                              {rm.enrollment_id} • {rm.department}
                            </div>
                          </div>
                          <span className="text-xs font-mono font-bold text-[#3B82F6] px-2 py-0.5 rounded bg-[#3B82F6]/10 border border-[#3B82F6]/20">
                            Bed {rm.bed_number}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs font-mono text-[var(--color-text-secondary)] italic">
                      No other roommates assigned to this unit.
                    </p>
                  )}
                </div>
              </div>

              {/* Maintenance Tickets & Grievance Actions */}
              <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold font-mono text-[var(--color-text-primary)]">
                      Maintenance & Repairs
                    </h3>
                    <p className="text-[11px] text-[var(--color-text-secondary)]">
                      Log electrical, plumbing or network issues
                    </p>
                  </div>
                  <button
                    onClick={() => setTicketModalOpen(true)}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-[#3B82F6] hover:bg-[#3B82F6]/90 text-black text-xs font-bold font-mono transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>New Ticket</span>
                  </button>
                </div>

                <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                  {hostelData.tickets && hostelData.tickets.length > 0 ? (
                    hostelData.tickets.map((t: any) => (
                      <div
                        key={t.id}
                        className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 text-xs font-mono"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[var(--color-text-primary)] flex items-center space-x-1">
                            <Wrench className="h-3 w-3 text-[#3B82F6]" />
                            <span>{t.category}</span>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              t.status === 'RESOLVED'
                                ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                                : 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                            }`}
                          >
                            {t.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
                          {t.description}
                        </p>
                        {t.warden_remarks && (
                          <div className="p-2 bg-[var(--color-surface-primary)] rounded border border-[var(--color-border)] text-[10px] text-[#10B981]">
                            <strong>Warden:</strong> {t.warden_remarks}
                          </div>
                        )}
                        <div className="text-[10px] text-[var(--color-text-secondary)] flex justify-between">
                          <span>Reported: {t.reported_at?.substring(0, 16)}</span>
                          {t.urgency === 'IMMEDIATE' && (
                            <span className="text-[#EF4444] font-bold">URGENT</span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-xs font-mono text-[var(--color-text-secondary)] border border-dashed border-[var(--color-border)] rounded-xl">
                      No active maintenance tickets filed.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-10 text-center space-y-3">
              <div className="p-4 bg-[var(--color-surface-secondary)] rounded-full w-16 h-16 mx-auto flex items-center justify-center text-[var(--color-text-secondary)]">
                <Home className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold font-mono text-[var(--color-text-primary)]">
                No Active Hostel Allocation
              </h3>
              <p className="text-xs text-[var(--color-text-secondary)] max-w-md mx-auto">
                You are currently registered as a Day Scholar or your room allotment request is pending with the Chief Warden Office.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. MESS & DINING TAB */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'mess' && (
        <div className="space-y-6">
          {/* Day Selector & Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--color-surface-primary)] border border-[var(--color-border)] p-4 rounded-2xl">
            <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
              {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDay(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors whitespace-nowrap ${
                    selectedDay === d
                      ? 'bg-[#3B82F6] text-black shadow'
                      : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <button
              onClick={() => setRebateModalOpen(true)}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black text-xs font-bold font-mono transition-colors self-start sm:self-auto shadow"
            >
              <Calendar className="h-4 w-4" />
              <span>Apply for Meal Rebate</span>
            </button>
          </div>

          {/* Menu Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {messMenu && messMenu.length > 0 ? (
              messMenu.map((m: any) => (
                <div
                  key={m.id}
                  className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-5 shadow-sm space-y-3 hover:border-[#3B82F6]/50 transition-colors"
                >
                  <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
                    <span className="text-xs font-bold font-mono uppercase text-[#3B82F6] tracking-wider">
                      {m.meal_type}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--color-text-secondary)] flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>{m.timing}</span>
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[var(--color-text-primary)]">{m.menu_title}</h4>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                      {m.items}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[var(--color-border)] flex items-center justify-between text-[11px] font-mono text-[var(--color-text-secondary)]">
                    <span>Nutritional Energy:</span>
                    <span className="font-bold text-[#10B981]">{m.calories} kcal</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-4 p-8 text-center text-xs font-mono text-[var(--color-text-secondary)] bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl">
                No mess menu configured for {selectedDay}.
              </div>
            )}
          </div>

          {/* Rebates Section */}
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  My Mess Absence Rebate Ledger
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Approved absence deductions (₹150/day) automatically credited to student semester fee invoice.
                </p>
              </div>
            </div>

            {rebates && rebates.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono text-left">
                  <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                    <tr>
                      <th className="p-3">Reference</th>
                      <th className="p-3">Absence Period</th>
                      <th className="p-3">Days</th>
                      <th className="p-3">Rebate Credit</th>
                      <th className="p-3">Reason</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {rebates.map((r: any) => (
                      <tr key={r.id} className="hover:bg-[var(--color-surface-secondary)]/50">
                        <td className="p-3 font-bold text-[#3B82F6]">{r.id}</td>
                        <td className="p-3 text-[var(--color-text-primary)]">
                          {r.start_date} to {r.end_date}
                        </td>
                        <td className="p-3 font-bold">{r.rebate_days} days</td>
                        <td className="p-3 font-bold text-[#10B981]">₹{r.rebate_amount}</td>
                        <td className="p-3 text-[var(--color-text-secondary)]">{r.reason}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs font-mono text-[var(--color-text-secondary)] italic">
                No previous mess rebate claims filed.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. LIBRARY ILS & OPAC TAB */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          {/* Active Borrowings Bar */}
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  My Active Book Loans & Renewals
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Maximum 3 concurrent circulation loans allowed per student account.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/30">
                {borrowings.length} Active Loans
              </span>
            </div>

            {borrowings && borrowings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {borrowings.map((b: any) => (
                  <div
                    key={b.borrowing_id}
                    className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-xs font-bold text-[var(--color-text-primary)] line-clamp-1">{b.title}</div>
                        <div className="text-[11px] font-mono text-[var(--color-text-secondary)]">{b.author}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                        {b.status}
                      </span>
                    </div>

                    <div className="space-y-1 text-[11px] font-mono text-[var(--color-text-secondary)]">
                      <div className="flex justify-between">
                        <span>Issued:</span>
                        <span className="text-[var(--color-text-primary)]">{b.issued_date}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Due Date:</span>
                        <span className="font-bold text-[#F59E0B]">{b.due_date}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shelf Location:</span>
                        <span className="text-[#3B82F6]">{b.shelf_location}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRenewLoan(b.borrowing_id)}
                      disabled={borrowingActionId === b.borrowing_id}
                      className="w-full flex items-center justify-center space-x-1.5 py-1.5 rounded-lg bg-[var(--color-surface-primary)] hover:bg-[#3B82F6] hover:text-black border border-[var(--color-border)] text-xs font-mono font-bold text-[var(--color-text-primary)] transition-colors"
                    >
                      <RefreshCw className={`h-3 w-3 ${borrowingActionId === b.borrowing_id ? 'animate-spin' : ''}`} />
                      <span>Renew (+14 Days)</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs font-mono text-[var(--color-text-secondary)] italic">
                You do not have any active book loans currently.
              </p>
            )}
          </div>

          {/* Search & Filter Catalog */}
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Library OPAC Search Engine
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Search 15,000+ indexed books, research handbooks, and monographs.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-2.5 text-[var(--color-text-secondary)]" />
                  <input
                    type="text"
                    placeholder="Search title, author, ISBN..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6] w-56"
                  />
                </div>

                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                >
                  <option value="ALL">All Departments</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Mechanical">Mechanical</option>
                </select>
              </div>
            </div>

            {/* Books Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono text-left">
                <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                  <tr>
                    <th className="p-3">Title & Edition</th>
                    <th className="p-3">Author</th>
                    <th className="p-3">ISBN</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Shelf</th>
                    <th className="p-3">Availability</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {books && books.length > 0 ? (
                    books.map((b: any) => (
                      <tr key={b.id} className="hover:bg-[var(--color-surface-secondary)]/50">
                        <td className="p-3 font-bold text-[var(--color-text-primary)]">{b.title}</td>
                        <td className="p-3 text-[var(--color-text-secondary)]">{b.author}</td>
                        <td className="p-3 text-[var(--color-text-secondary)]">{b.isbn}</td>
                        <td className="p-3">{b.department}</td>
                        <td className="p-3 text-[#3B82F6] font-bold">{b.shelf_location}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              b.available_copies > 0
                                ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                                : 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                            }`}
                          >
                            {b.available_copies} of {b.total_copies} In Stock
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleBorrowBook(b.id, b.title)}
                            disabled={b.available_copies <= 0 || borrowingActionId === b.id}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                              b.available_copies > 0
                                ? 'bg-[#3B82F6] hover:bg-[#3B82F6]/90 text-black shadow'
                                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] cursor-not-allowed'
                            }`}
                          >
                            {borrowingActionId === b.id ? 'Checking out...' : 'Check Out'}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-xs text-[var(--color-text-secondary)]">
                        No catalog books matching search parameters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 4. TRANSPORT & GPS TAB */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'transport' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Digital Bus Pass Card */}
            <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 border-b border-[var(--color-border)] pb-3">
                <ShieldCheck className="h-5 w-5 text-[#10B981]" />
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Digital Transit Pass
                </h3>
              </div>

              {busPass ? (
                <div className="p-5 rounded-2xl bg-gradient-to-br from-[#3B82F6]/10 via-[var(--color-surface-secondary)] to-[#10B981]/10 border border-[#3B82F6]/40 shadow space-y-4 font-mono text-xs">
                  <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                    <div>
                      <div className="text-[10px] uppercase text-[var(--color-text-secondary)]">Route No.</div>
                      <div className="text-base font-bold text-[#3B82F6]">{busPass.route_number}</div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40">
                      ACTIVE PASS
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-sm font-bold text-[var(--color-text-primary)]">{busPass.route_name}</div>
                    <div className="text-[11px] text-[var(--color-text-secondary)]">
                      Vehicle: <span className="text-[var(--color-text-primary)] font-bold">{busPass.bus_registration}</span>
                    </div>
                    <div className="text-[11px] text-[var(--color-text-secondary)]">
                      Assigned Stop: <span className="text-[#3B82F6] font-bold">{busPass.pickup_stop}</span>
                    </div>
                    <div className="text-[11px] text-[var(--color-text-secondary)]">
                      Pass Number: <span className="text-[var(--color-text-primary)]">{busPass.pass_number}</span>
                    </div>
                    <div className="text-[11px] text-[var(--color-text-secondary)]">
                      Valid Till: <span className="text-[#10B981]">{busPass.valid_till}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[var(--color-border)] flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-[var(--color-text-secondary)]">Driver Contact</div>
                      <div className="font-bold text-[var(--color-text-primary)] flex items-center space-x-1">
                        <Phone className="h-3 w-3 text-[#10B981]" />
                        <span>{busPass.driver_phone}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-[var(--color-text-secondary)]">Speed & Status</div>
                      <div className="text-[#3B82F6] font-bold">{busPass.speed_kmh} km/h • En Route</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-xs font-mono text-[var(--color-text-secondary)] border border-dashed border-[var(--color-border)] rounded-xl">
                  No active bus pass issued to your profile.
                </div>
              )}
            </div>

            {/* Live GPS Fleet Telemetry */}
            <div className="lg:col-span-2 bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <div className="flex items-center space-x-2">
                  <Compass className="h-5 w-5 text-[#3B82F6] animate-pulse" />
                  <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                    Live Campus Bus GPS Radar
                  </h3>
                </div>
                <span className="px-2.5 py-1 text-xs font-mono font-bold rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
                  <span>GPS Telemetry Active</span>
                </span>
              </div>

              <div className="space-y-4">
                {routes && routes.length > 0 ? (
                  routes.map((r: any) => (
                    <div
                      key={r.id}
                      className="p-5 rounded-2xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-4 font-mono text-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-0.5 rounded bg-[#3B82F6] text-black font-bold">
                              {r.route_number}
                            </span>
                            <span className="font-bold text-sm text-[var(--color-text-primary)]">
                              {r.route_name}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--color-text-secondary)] mt-1">
                            Reg: {r.bus_registration} • Driver: {r.driver_name} ({r.driver_phone})
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 text-right">
                          <div>
                            <div className="text-[10px] text-[var(--color-text-secondary)]">Speed</div>
                            <div className="text-sm font-bold text-[#10B981]">{r.speed_kmh} km/h</div>
                          </div>
                          <div className="px-3 py-1.5 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#3B82F6]">
                            <div className="text-[10px]">Campus Arrival</div>
                            <div className="text-sm font-bold">{r.eta_minutes} mins</div>
                          </div>
                        </div>
                      </div>

                      {/* Route Path Stops */}
                      <div className="pt-2 border-t border-[var(--color-border)]">
                        <div className="text-[10px] uppercase font-bold text-[var(--color-text-secondary)] mb-2 flex items-center space-x-1">
                          <MapPin className="h-3 w-3 text-[#3B82F6]" />
                          <span>Stop Progression (Current: {r.current_stop} ➔ Next: {r.next_stop})</span>
                        </div>
                        <div className="flex items-center space-x-2 overflow-x-auto py-1">
                          {r.stops.map((item: any, sIdx: number) => {
                            const stopName = typeof item === 'object' && item !== null ? item.stop : item;
                            const stopTime = typeof item === 'object' && item !== null ? item.time : null;
                            const isCurrent = stopName === r.current_stop;
                            const isNext = stopName === r.next_stop;
                            return (
                              <div
                                key={sIdx}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono whitespace-nowrap border flex items-center space-x-1 ${
                                  isCurrent
                                    ? 'bg-[#10B981] text-black font-bold border-[#10B981]'
                                    : isNext
                                    ? 'bg-[#3B82F6]/20 text-[#3B82F6] font-bold border-[#3B82F6]/50'
                                    : 'bg-[var(--color-surface-primary)] text-[var(--color-text-secondary)] border-[var(--color-border)]'
                                }`}
                              >
                                {isCurrent && <span>📍</span>}
                                <span>{stopName}</span>
                                {stopTime && <span className="opacity-70 text-[9px]">({stopTime})</span>}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs font-mono text-[var(--color-text-secondary)]">
                    No active transport routes loaded.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* GRIEVANCE TICKET MODAL */}
      {/* ------------------------------------------------------------- */}
      {ticketModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#3B82F6]">
                <Wrench className="h-5 w-5" />
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Report Hostel Maintenance
                </h3>
              </div>
              <button
                onClick={() => setTicketModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTicket} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Issue Category</label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                >
                  <option value="WIFI">Wi-Fi & Internet Connectivity</option>
                  <option value="ELECTRICAL">Electrical (Lights, Fan, Switchboard)</option>
                  <option value="PLUMBING">Plumbing & Bathroom Fittings</option>
                  <option value="FURNITURE">Furniture & Carpentry</option>
                  <option value="HOUSEKEEPING">Housekeeping & Deep Clean</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Urgency Level</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTicketUrgency('STANDARD')}
                    className={`py-2 rounded-xl text-center border font-bold ${
                      ticketUrgency === 'STANDARD'
                        ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-[#3B82F6]'
                        : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    Standard (24-48 hrs)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicketUrgency('IMMEDIATE')}
                    className={`py-2 rounded-xl text-center border font-bold ${
                      ticketUrgency === 'IMMEDIATE'
                        ? 'bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444]'
                        : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    Immediate (&lt; 4 hrs)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Problem Description</label>
                <textarea
                  rows={3}
                  value={ticketDescription}
                  onChange={(e) => setTicketDescription(e.target.value)}
                  placeholder="Specify problem location, symptoms, and severity..."
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTicketModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="px-5 py-2 rounded-xl bg-[#3B82F6] text-black font-bold hover:bg-[#3B82F6]/90 shadow"
                >
                  {submittingTicket ? 'Submitting...' : 'Dispatch Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MESS REBATE MODAL */}
      {/* ------------------------------------------------------------- */}
      {rebateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <Coffee className="h-5 w-5" />
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Apply for Mess Meal Rebate
                </h3>
              </div>
              <button
                onClick={() => setRebateModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitRebate} className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[var(--color-text-secondary)] mb-1">Start Date</label>
                  <input
                    type="date"
                    value={rebateStart}
                    onChange={(e) => setRebateStart(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                  />
                </div>
                <div>
                  <label className="block text-[var(--color-text-secondary)] mb-1">End Date</label>
                  <input
                    type="date"
                    value={rebateEnd}
                    onChange={(e) => setRebateEnd(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Sanctioned Reason for Absence</label>
                <input
                  type="text"
                  placeholder="e.g. Attending hackathon, medical leave, family event"
                  value={rebateReason}
                  onChange={(e) => setRebateReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981]">
                <span>Rate: ₹150.00 / day rebate. Credited into student billing ledger upon verification.</span>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRebateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRebate}
                  className="px-5 py-2 rounded-xl bg-[#10B981] text-black font-bold hover:bg-[#10B981]/90 shadow"
                >
                  {submittingRebate ? 'Applying...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
