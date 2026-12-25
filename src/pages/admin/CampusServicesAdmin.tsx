import React, { useState, useEffect } from 'react';
import {
  Home,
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
  Wrench,
  Bed,
  Users,
  Compass,
  Check,
  Building2,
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

export function CampusServicesAdmin() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'hostel' | 'library' | 'transport'>('hostel');
  const [loading, setLoading] = useState<boolean>(true);

  // 1. Hostel & Tickets
  const [rooms, setRooms] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [wardenRemarks, setWardenRemarks] = useState('');
  const [resolvingTicket, setResolvingTicket] = useState(false);

  // 2. Library OPAC Catalog
  const [catalog, setCatalog] = useState<any[]>([]);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');

  // 3. Transport Fleet
  const [routes, setRoutes] = useState<any[]>([]);

  const getAuthToken = () => localStorage.getItem('academia_x_token') || localStorage.getItem('token') || '';

  // Fetch Hostel & Maintenance
  const fetchHostelData = async () => {
    try {
      const token = getAuthToken();
      const res = await fetch('/api/campus-services/hostel/rooms', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setRooms(data.rooms);
        setTickets(data.tickets);
      }
    } catch (err) {
      console.error('Failed to load hostel data', err);
    }
  };

  // Fetch Library Catalog
  const fetchCatalogData = async () => {
    try {
      const token = getAuthToken();
      const res = await fetch(
        `/api/campus-services/library/catalog?q=${encodeURIComponent(catalogSearch)}&department=${selectedDept}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      if (data.success) setCatalog(data.books);
    } catch (err) {
      console.error('Failed to load library catalog', err);
    }
  };

  // Fetch Transport Routes
  const fetchTransportData = async () => {
    try {
      const token = getAuthToken();
      const res = await fetch('/api/campus-services/transport/routes', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setRoutes(data.routes);
    } catch (err) {
      console.error('Failed to load transport data', err);
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchHostelData(), fetchCatalogData(), fetchTransportData()]).finally(() => {
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    fetchCatalogData();
  }, [catalogSearch, selectedDept]);

  // Resolve Maintenance Grievance
  const handleResolveTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setResolvingTicket(true);
    try {
      const token = getAuthToken();
      const res = await fetch('/api/campus-services/hostel/maintenance/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ticketId: selectedTicket.id,
          remarks: wardenRemarks || 'Inspected and repaired by facilities team.',
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setResolveModalOpen(false);
        setSelectedTicket(null);
        setWardenRemarks('');
        fetchHostelData();
      } else {
        showToast(data.message || 'Failed to resolve ticket', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Network error', 'error');
    } finally {
      setResolvingTicket(false);
    }
  };

  // Calculations
  const totalBeds = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
  const occupiedBeds = rooms.reduce((acc, r) => acc + (r.occupied_beds || 0), 0);
  const pendingTickets = tickets.filter((t) => t.status !== 'RESOLVED').length;
  const totalBooks = catalog.reduce((acc, b) => acc + (b.total_copies || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Console Banner */}
      <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 text-xs font-bold rounded-md bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/30">
                Campus Operations &amp; Facilities
              </span>
              <span className="text-xs text-[var(--color-text-secondary)] font-mono">
                Institutional Infrastructure & Facility Command
              </span>
            </div>
            <h1 className="text-2xl font-bold font-mono text-[var(--color-text-primary)] mt-1">
              Campus Facilities & Infrastructure Center
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Hostel allocations, warden maintenance dispatch, library circulation management, and live GPS transit telemetry.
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
              <Building2 className="h-4 w-4" />
              <span>Hostels & Grievances</span>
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
              <span>Library Catalog ILS</span>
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
              <span>Transit Fleet Radar</span>
            </button>
          </div>
        </div>

        {/* Global Key Metrics KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[var(--color-border)]">
          <div className="p-4 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
            <div className="text-[10px] uppercase font-mono text-[var(--color-text-secondary)]">Hostel Occupancy</div>
            <div className="text-xl font-bold font-mono text-[var(--color-text-primary)] mt-1">
              {occupiedBeds} / {totalBeds}
              <span className="text-xs text-[#3B82F6] ml-2">
                ({totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0}%)
              </span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
            <div className="text-[10px] uppercase font-mono text-[var(--color-text-secondary)]">Open Grievances</div>
            <div className="text-xl font-bold font-mono text-[#F59E0B] mt-1">
              {pendingTickets} <span className="text-xs text-[var(--color-text-secondary)]">Active Tickets</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
            <div className="text-[10px] uppercase font-mono text-[var(--color-text-secondary)]">Library Catalog</div>
            <div className="text-xl font-bold font-mono text-[#10B981] mt-1">
              {totalBooks} <span className="text-xs text-[var(--color-text-secondary)]">Volumes</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
            <div className="text-[10px] uppercase font-mono text-[var(--color-text-secondary)]">Active Transit Fleet</div>
            <div className="text-xl font-bold font-mono text-[#3B82F6] mt-1">
              {routes.length} <span className="text-xs text-[var(--color-text-secondary)]">Routes Live</span>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 1. HOSTEL & MAINTENANCE GRIEVANCES TAB */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'hostel' && (
        <div className="space-y-6">
          {/* Maintenance Ticket Queue */}
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Warden Maintenance Dispatch & Resolution Queue
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Student reported facility grievances across electrical, Wi-Fi, plumbing, and housekeeping.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
                {pendingTickets} Unresolved
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono text-left">
                <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                  <tr>
                    <th className="p-3">Ticket ID</th>
                    <th className="p-3">Student & Location</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Urgency</th>
                    <th className="p-3">Description</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {tickets && tickets.length > 0 ? (
                    tickets.map((t: any) => (
                      <tr key={t.id} className="hover:bg-[var(--color-surface-secondary)]/50">
                        <td className="p-3 font-bold text-[#3B82F6]">{t.id}</td>
                        <td className="p-3">
                          <div className="font-bold text-[var(--color-text-primary)]">{t.student_name}</div>
                          <div className="text-[10px] text-[var(--color-text-secondary)]">
                            {t.block_name} • Room {t.room_number}
                          </div>
                        </td>
                        <td className="p-3 font-bold">{t.category}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              t.urgency === 'IMMEDIATE'
                                ? 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]'
                            }`}
                          >
                            {t.urgency}
                          </span>
                        </td>
                        <td className="p-3 text-[var(--color-text-secondary)] max-w-xs truncate">
                          {t.description}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              t.status === 'RESOLVED'
                                ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                                : 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          {t.status !== 'RESOLVED' ? (
                            <button
                              onClick={() => {
                                setSelectedTicket(t);
                                setResolveModalOpen(true);
                              }}
                              className="px-3 py-1 rounded-lg bg-[#10B981] hover:bg-[#10B981]/90 text-black font-bold text-xs shadow"
                            >
                              Resolve
                            </button>
                          ) : (
                            <span className="text-[10px] text-[#10B981] font-bold">Closed</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-xs text-[var(--color-text-secondary)]">
                        No maintenance grievances recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Master Room Matrix */}
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Master Hostel Room Inventory
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Real-time bed occupancy across all residential blocks.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/30">
                {rooms.length} Units Configured
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono text-left">
                <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                  <tr>
                    <th className="p-3">Block Name</th>
                    <th className="p-3">Room</th>
                    <th className="p-3">Floor</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Occupancy</th>
                    <th className="p-3">Fee / Sem</th>
                    <th className="p-3">Amenities</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {rooms && rooms.length > 0 ? (
                    rooms.map((r: any) => (
                      <tr key={r.id} className="hover:bg-[var(--color-surface-secondary)]/50">
                        <td className="p-3 font-bold text-[var(--color-text-primary)]">{r.block_name}</td>
                        <td className="p-3 font-bold text-[#3B82F6]">{r.room_number}</td>
                        <td className="p-3">Floor {r.floor_number}</td>
                        <td className="p-3">{r.room_type}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              r.occupied_beds >= r.capacity
                                ? 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                                : 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                            }`}
                          >
                            {r.occupied_beds} / {r.capacity} Beds Filled
                          </span>
                        </td>
                        <td className="p-3 font-bold text-[#10B981]">₹{r.fee_per_semester?.toLocaleString()}</td>
                        <td className="p-3 text-[var(--color-text-secondary)]">
                          {parseAmenities(r.amenities).join(', ')}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-xs text-[var(--color-text-secondary)]">
                        No rooms configured.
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
      {/* 2. LIBRARY CATALOG ILS TAB */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Integrated Library System (ILS) Master Catalog
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Manage book circulation, shelf indexes, and active inventory.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-2.5 text-[var(--color-text-secondary)]" />
                  <input
                    type="text"
                    placeholder="Search catalog..."
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    className="pl-9 pr-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6] w-56"
                  />
                </div>

                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                >
                  <option value="ALL">All Departments</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Mechanical">Mechanical</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono text-left">
                <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                  <tr>
                    <th className="p-3">Title & Edition</th>
                    <th className="p-3">Author</th>
                    <th className="p-3">ISBN</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Shelf</th>
                    <th className="p-3">Available</th>
                    <th className="p-3">Total Copies</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {catalog && catalog.length > 0 ? (
                    catalog.map((b: any) => (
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
                            {b.available_copies} Available
                          </span>
                        </td>
                        <td className="p-3 font-bold text-[var(--color-text-primary)]">{b.total_copies}</td>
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
      {/* 3. TRANSIT FLEET RADAR TAB */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'transport' && (
        <div className="space-y-6">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2">
                <Compass className="h-5 w-5 text-[#3B82F6] animate-pulse" />
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Live Fleet Dispatch & GPS Telemetry
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                {routes.length} Active Bus Fleets
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {routes && routes.length > 0 ? (
                routes.map((r: any) => (
                  <div
                    key={r.id}
                    className="p-5 rounded-2xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-4 font-mono text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded bg-[#3B82F6] text-black font-bold">
                        {r.route_number}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                        {r.speed_kmh} km/h • En Route
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-[var(--color-text-primary)]">{r.route_name}</h4>
                      <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5">
                        Vehicle: {r.bus_registration} • Driver: {r.driver_name} ({r.driver_phone})
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] p-3 bg-[var(--color-surface-primary)] rounded-xl border border-[var(--color-border)]">
                      <div>
                        <span className="text-[10px] text-[var(--color-text-secondary)]">Current Stop:</span>
                        <div className="font-bold text-[#10B981]">{r.current_stop}</div>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--color-text-secondary)]">Next Stop:</span>
                        <div className="font-bold text-[#3B82F6]">{r.next_stop}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="text-[var(--color-text-secondary)]">Campus Arrival ETA:</span>
                      <span className="font-bold text-[#3B82F6]">{r.eta_minutes} mins</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs font-mono text-[var(--color-text-secondary)]">
                  No active fleet data loaded.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* RESOLVE TICKET MODAL */}
      {/* ------------------------------------------------------------- */}
      {resolveModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <Check className="h-5 w-5" />
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Resolve Grievance Ticket
                </h3>
              </div>
              <button
                onClick={() => setResolveModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
                <div className="text-[10px] text-[var(--color-text-secondary)]">Ticket: {selectedTicket.id}</div>
                <div className="font-bold text-[var(--color-text-primary)]">
                  {selectedTicket.category} • {selectedTicket.block_name} (Room {selectedTicket.room_number})
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)]">{selectedTicket.description}</p>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">
                  Warden / Maintenance Action Remarks
                </label>
                <textarea
                  rows={3}
                  value={wardenRemarks}
                  onChange={(e) => setWardenRemarks(e.target.value)}
                  placeholder="e.g. Electrician replaced capacitor. Circuit tested and verified."
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResolveModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleResolveTicket}
                  disabled={resolvingTicket}
                  className="px-5 py-2 rounded-xl bg-[#10B981] text-black font-bold hover:bg-[#10B981]/90 shadow"
                >
                  {resolvingTicket ? 'Resolving...' : 'Confirm Resolution'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
