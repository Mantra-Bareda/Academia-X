import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Building,
  Cpu,
  Layers,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Users,
  ChevronRight,
  Filter,
  Flame,
  Check,
  Zap,
  Radio,
  Share2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface TimetableSlot {
  id: string;
  department: string;
  semester: number;
  section: string;
  courseCode: string;
  courseTitle: string;
  facultyName: string;
  roomId: string;
  roomNumber: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotType: string;
  batchPartition?: string;
  isRescheduled: boolean | number;
  rescheduledReason?: string;
}

interface Room {
  id: string;
  roomNumber: string;
  building: string;
  roomType: string;
  capacity: number;
  currentOccupancy: number;
  thermalOccupancy?: number;
  ambientTemp?: number;
  vacancyStatus?: string;
  status: string;
}

interface FacultyWorkload {
  id: string;
  facultyName: string;
  department: string;
  maxWeeklyHours: number;
  assignedTheoryHours: number;
  assignedLabHours: number;
  totalAssignedHours: number;
  overtimeHours: number;
  workloadStatus: string;
}

export function TimetablePortal() {
  const { token, user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'weekly' | 'facilities' | 'workload' | 'emergency'>('weekly');
  const [loading, setLoading] = useState(false);

  // Data states
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [workloads, setWorkloads] = useState<FacultyWorkload[]>([]);

  // Filters
  const [selectedDay, setSelectedDay] = useState('ALL');
  const [selectedDept, setSelectedDept] = useState('Computer Science & Engineering (AI)');
  const [selectedSem, setSelectedSem] = useState(5);

  // Swap modal state
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimetableSlot | null>(null);
  const [targetRoomId, setTargetRoomId] = useState('');

  // Emergency reschedule form
  const [affectedDay, setAffectedDay] = useState('FRIDAY');
  const [substituteDay, setSubstituteDay] = useState('SATURDAY');
  const [closureReason, setClosureReason] = useState('Campus Electrical Grid Upgrade');

  useEffect(() => {
    fetchWeeklySlots();
    fetchRooms();
    fetchWorkloads();
  }, [selectedDept, selectedSem, selectedDay]);

  const fetchWeeklySlots = async () => {
    try {
      let url = `/api/timetable/weekly?department=${encodeURIComponent(selectedDept)}&semester=${selectedSem}`;
      if (selectedDay !== 'ALL') {
        url += `&dayOfWeek=${selectedDay}`;
      }
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setSlots(data.slots || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchRooms = async () => {
    try {
      const res = await fetch('/api/timetable/rooms', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setRooms(data.rooms || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchWorkloads = async () => {
    try {
      const res = await fetch('/api/timetable/faculty-workload', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setWorkloads(data.workloads || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleExecuteRoomSwap = async () => {
    if (!selectedSlot || !targetRoomId) return;
    setLoading(true);
    try {
      const res = await fetch('/api/timetable/rooms/swap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          slotId: selectedSlot.id,
          newRoomId: targetRoomId,
          reason: 'IoT thermal vacancy optimization',
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setSwapModalOpen(false);
        fetchWeeklySlots();
        fetchRooms();
      } else {
        showToast(data.message || 'Room swap conflict', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEmergencyReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/timetable/emergency-reschedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          affectedDay,
          substituteDay,
          reason: closureReason,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchWeeklySlots();
      } else {
        showToast(data.message || 'Reschedule failed', 'error');
      }
    } catch (e: any) {
      showToast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCalendarSync = async (provider: string) => {
    try {
      const res = await fetch('/api/timetable/calendar/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Synced with ${provider}! Feed: ${data.feedUrl}`, 'success');
      } else {
        showToast(data.message, 'error');
      }
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* Top Banner Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[var(--color-surface-secondary)] to-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center space-x-2.5 text-[#3B82F6] mb-1">
            <Calendar className="h-5 w-5" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider">
              Academic Timetable &amp; Classroom Scheduling
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
            Master Timetable &amp; Smart Facilities Engine
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1">
            Conflict-free scheduling, lab batch partitioning (A1/A2), Smart IoT occupancy detection, and bi-directional calendar sync.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleCalendarSync('GOOGLE_CALENDAR')}
            className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors"
          >
            <Share2 className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>Sync Google Cal</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-[var(--color-border)] pb-2 overflow-x-auto">
        {[
          { id: 'weekly', label: `Weekly Timetable Grid (${slots.length} Classes)` },
          { id: 'facilities', label: `Smart Rooms & IoT Telemetry (${rooms.length})` },
          { id: 'workload', label: 'Faculty Teaching Load Equity' },
          { id: 'emergency', label: 'Emergency Reschedule Engine' },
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

      {/* TAB 1: WEEKLY TIMETABLE GRID */}
      {activeTab === 'weekly' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono text-[var(--color-text-secondary)]">Day:</span>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] outline-none"
              >
                <option value="ALL">All Days (Mon - Fri)</option>
                <option value="MONDAY">Monday</option>
                <option value="TUESDAY">Tuesday</option>
                <option value="WEDNESDAY">Wednesday</option>
                <option value="THURSDAY">Thursday</option>
                <option value="FRIDAY">Friday</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono text-[var(--color-text-secondary)]">Branch:</span>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] outline-none"
              >
                <option value="Computer Science & Engineering (AI)">CSE (AI)</option>
                <option value="Electronics & Communication Engineering">ECE</option>
                <option value="Mechanical Engineering">Mechanical</option>
              </select>

              <span className="text-xs font-mono text-[var(--color-text-secondary)]">Sem:</span>
              <select
                value={selectedSem}
                onChange={(e) => setSelectedSem(parseInt(e.target.value, 10))}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] outline-none"
              >
                <option value={1}>Sem 1</option>
                <option value={3}>Sem 3</option>
                <option value={5}>Sem 5</option>
                <option value={7}>Sem 7</option>
              </select>
            </div>
          </div>

          {/* Slots Table */}
          <div className="p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] overflow-x-auto shadow-sm">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-3 px-3">Day</th>
                  <th className="py-3 px-3">Time Window</th>
                  <th className="py-3 px-3">Course</th>
                  <th className="py-3 px-3">Type &amp; Batch</th>
                  <th className="py-3 px-3">Instructor</th>
                  <th className="py-3 px-3">Room / Lab</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {slots.map((s) => (
                  <tr key={s.id} className="hover:bg-[var(--color-surface-hover)] transition-colors">
                    <td className="py-3 px-3 font-bold text-[#3B82F6]">{s.dayOfWeek}</td>
                    <td className="py-3 px-3 font-semibold text-[var(--color-text-primary)]">{s.startTime} - {s.endTime}</td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-[var(--color-text-primary)]">{s.courseCode}</div>
                      <div className="text-[10px] text-[var(--color-text-muted)] truncate max-w-[200px]">{s.courseTitle}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center space-x-1.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          s.slotType === 'LAB_PRACTICAL'
                            ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                            : s.slotType === 'TUTORIAL'
                            ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                            : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)]'
                        }`}>
                          {s.slotType}
                        </span>
                        {s.batchPartition && s.batchPartition !== 'ALL' && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/30">
                            {s.batchPartition}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[var(--color-text-secondary)]">{s.facultyName}</td>
                    <td className="py-3 px-3 font-semibold text-[var(--color-text-primary)]">{s.roomNumber}</td>
                    <td className="py-3 px-3">
                      {s.isRescheduled ? (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30 font-bold" title={s.rescheduledReason}>
                          RELOCATED
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-bold">
                          CONFIRMED
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedSlot(s);
                          setSwapModalOpen(true);
                        }}
                        className="px-2 py-1 rounded bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-[10px] font-mono text-[var(--color-text-primary)] hover:border-[#3B82F6] transition-colors"
                      >
                        Swap Room
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: SMART ROOMS & IOT TELEMETRY */}
      {activeTab === 'facilities' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms.map((r) => (
              <div key={r.id} className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-3 shadow-sm">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
                  <div className="flex items-center space-x-2">
                    <Building className="h-4 w-4 text-[#3B82F6]" />
                    <span className="font-bold text-sm text-[var(--color-text-primary)] font-mono">{r.roomNumber}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                    r.status === 'OCCUPIED'
                      ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                      : 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                  }`}>
                    {r.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs font-mono text-[var(--color-text-secondary)]">
                  <div className="flex justify-between">
                    <span>Building:</span>
                    <span className="text-[var(--color-text-primary)]">{r.building} (Floor {r.id.includes('3') ? '3' : '2'})</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Type:</span>
                    <span className="text-[var(--color-text-primary)] font-semibold">{r.roomType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Capacity:</span>
                    <span className="font-bold text-[var(--color-text-primary)]">{r.capacity} Seats</span>
                  </div>
                </div>

                {/* IoT Live Sensor Badge */}
                <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[var(--color-text-secondary)] flex items-center space-x-1">
                      <Radio className="h-3 w-3 text-[#10B981] animate-pulse" />
                      <span>IoT Thermal Nodes:</span>
                    </span>
                    <span className="font-bold text-[#10B981]">{r.thermalOccupancy || r.currentOccupancy} Heads</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[var(--color-text-secondary)]">Vacancy State:</span>
                    <span className={`font-bold ${
                      r.vacancyStatus === 'GHOST_VACANCY' ? 'text-[#F59E0B]' : 'text-[#10B981]'
                    }`}>
                      {r.vacancyStatus || 'OPTIMAL'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: FACULTY WORKLOAD EQUITY */}
      {activeTab === 'workload' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] overflow-x-auto shadow-sm">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)] font-mono mb-3 flex items-center space-x-2">
              <Users className="h-4 w-4 text-[#10B981]" />
              <span>Faculty Teaching Load Equity &amp; Overtime Register (AICTE Norms)</span>
            </h2>

            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-2.5 px-3">Faculty Instructor</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Theory Hours</th>
                  <th className="py-2.5 px-3">Lab Hours</th>
                  <th className="py-2.5 px-3">Total Contact Hours</th>
                  <th className="py-2.5 px-3">Max Weekly Limit</th>
                  <th className="py-2.5 px-3">Overtime Hours</th>
                  <th className="py-2.5 px-3">Equity Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {workloads.map((w) => (
                  <tr key={w.id} className="hover:bg-[var(--color-surface-hover)]">
                    <td className="py-2.5 px-3 font-semibold text-[var(--color-text-primary)]">{w.facultyName}</td>
                    <td className="py-2.5 px-3 text-[var(--color-text-secondary)]">{w.department}</td>
                    <td className="py-2.5 px-3">{w.assignedTheoryHours} hrs</td>
                    <td className="py-2.5 px-3">{w.assignedLabHours} hrs</td>
                    <td className="py-2.5 px-3 font-bold text-[var(--color-text-primary)]">{w.totalAssignedHours} hrs / wk</td>
                    <td className="py-2.5 px-3 text-[var(--color-text-secondary)]">{w.maxWeeklyHours} hrs</td>
                    <td className="py-2.5 px-3 font-bold text-[#F59E0B]">{w.overtimeHours > 0 ? `+${w.overtimeHours} hrs` : '0'}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        w.workloadStatus === 'OVERBURDENED'
                          ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                          : 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                      }`}>
                        {w.workloadStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: EMERGENCY RESCHEDULE ENGINE */}
      {activeTab === 'emergency' && (
        <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] max-w-2xl mx-auto shadow-md space-y-5">
          <div>
            <h2 className="text-base font-bold text-[var(--color-text-primary)] font-mono flex items-center space-x-2">
              <Zap className="h-5 w-5 text-[#F59E0B]" />
              <span>Automated Holiday &amp; Emergency Reschedule Propagation Engine</span>
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1 font-mono">
              Instantly shifts institutional lectures when unexpected weather, emergency holidays or facility closures occur.
            </p>
          </div>

          <form onSubmit={handleEmergencyReschedule} className="space-y-4 text-xs font-mono">
            <div>
              <label className="block text-[var(--color-text-secondary)] mb-1">Affected Day of Week *</label>
              <select
                value={affectedDay}
                onChange={(e) => setAffectedDay(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none"
              >
                <option value="MONDAY">Monday</option>
                <option value="TUESDAY">Tuesday</option>
                <option value="WEDNESDAY">Wednesday</option>
                <option value="THURSDAY">Thursday</option>
                <option value="FRIDAY">Friday</option>
              </select>
            </div>

            <div>
              <label className="block text-[var(--color-text-secondary)] mb-1">Substitute Schedule Template *</label>
              <select
                value={substituteDay}
                onChange={(e) => setSubstituteDay(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none"
              >
                <option value="SATURDAY">Saturday</option>
                <option value="SUNDAY">Sunday</option>
              </select>
            </div>

            <div>
              <label className="block text-[var(--color-text-secondary)] mb-1">Closure Incident Reason *</label>
              <input
                type="text"
                required
                value={closureReason}
                onChange={(e) => setClosureReason(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#F59E0B] hover:bg-[#F59E0B]/90 text-black font-bold transition-all shadow-md"
              >
                {loading ? 'Propagating Reschedule...' : 'Propagate Emergency Reschedule to Campus'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ROOM SWAP MODAL */}
      {swapModalOpen && selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in font-mono text-xs">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
              Dynamic Room Swapper (IoT Occupancy)
            </h3>
            <p className="text-[11px] text-[var(--color-text-secondary)]">
              Relocating: <strong className="text-[#3B82F6]">{selectedSlot.courseCode}</strong> on {selectedSlot.dayOfWeek} at {selectedSlot.startTime} (Current: {selectedSlot.roomNumber}).
            </p>

            <div className="space-y-2">
              <label className="block text-[var(--color-text-secondary)]">Select New Room / Lab *</label>
              <select
                value={targetRoomId}
                onChange={(e) => setTargetRoomId(e.target.value)}
                className="w-full p-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none"
              >
                <option value="">-- Choose Target Facility --</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.roomNumber} ({r.roomType} • {r.capacity} Seats • {r.building})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setSwapModalOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteRoomSwap}
                disabled={!targetRoomId || loading}
                className="px-4 py-1.5 rounded-xl bg-[#3B82F6] text-black font-bold hover:bg-[#3B82F6]/90 disabled:opacity-50"
              >
                {loading ? 'Swapping...' : 'Confirm Swap'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
