import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  useCreateRoomAvailability,
  useCreateTimetableRoom,
  useDeleteRoomAvailability,
  useTimetableRoom,
  useTimetableRooms,
  useUpdateRoomAvailability,
  useUpdateTimetableRoom,
} from "../hooks/timetable-room.hooks";
import type {
  CreateRoomAvailabilityInput,
  CreateTimetableRoomInput,
  TimetableRoom,
  TimetableRoomAvailability,
  TimetableRoomDay,
  UpdateTimetableRoomInput,
} from "../types/timetable-room.types";

const DAYS: { value: TimetableRoomDay; label: string }[] = [
  { value: "MONDAY", label: "Monday" },
  { value: "TUESDAY", label: "Tuesday" },
  { value: "WEDNESDAY", label: "Wednesday" },
  { value: "THURSDAY", label: "Thursday" },
  { value: "FRIDAY", label: "Friday" },
  { value: "SATURDAY", label: "Saturday" },
];

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";
const labelClass = "text-sm font-medium text-slate-700";
const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";

function BuildingIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 20.25h16.5M5.25 20.25V5.75A1.75 1.75 0 0 1 7 4h10a1.75 1.75 0 0 1 1.75 1.75v14.5M8.5 8h1m5 0h1m-7 4h1m5 0h1m-7 4h1m5 0h1M10 20.25v-2.5a2 2 0 0 1 4 0v2.5" />
    </svg>
  );
}

function ClockIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="8.75" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3.25 2" />
    </svg>
  );
}

function UsersIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m6-8a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6.5-7.5a3.5 3.5 0 0 1 0 6.8M17 15h.5a3.5 3.5 0 0 1 3.5 3.5V20" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function dayLabel(day: TimetableRoomDay) {
  return DAYS.find((item) => item.value === day)?.label ?? day;
}

function ModalShell({
  title,
  description,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl ${wide ? "max-w-2xl" : "max-w-lg"}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-950">{title}</h2>
            {description ? <p className="mt-1 max-w-xl text-sm leading-5 text-slate-500">{description}</p> : null}
          </div>
          <button type="button" onClick={onClose} className="ml-4 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Close dialog">
            <CloseIcon />
          </button>
        </div>
        <div className="px-5 py-5 sm:px-6">{children}</div>
      </section>
    </div>
  );
}

function RoomForm({
  initial,
  busy,
  onCancel,
  onSubmit,
}: {
  initial?: TimetableRoom;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (input: CreateTimetableRoomInput | UpdateTimetableRoomInput) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [capacity, setCapacity] = useState(initial?.capacity?.toString() ?? "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = {
      name: name.trim(),
      capacity: capacity.trim() === "" ? null : Number(capacity),
    };
    onSubmit(input);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label className={labelClass} htmlFor="room-name">Room name</label>
        <input id="room-name" className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Science Laboratory" minLength={2} maxLength={100} required autoFocus />
      </div>
      <div>
        <label className={labelClass} htmlFor="room-capacity">Maximum capacity <span className="font-normal text-slate-400">(optional)</span></label>
        <input id="room-capacity" className={inputClass} type="number" inputMode="numeric" min={1} max={5000} step={1} value={capacity} onChange={(event) => setCapacity(event.target.value)} placeholder="e.g. 35" />
        <p className="mt-1.5 text-xs text-slate-500">Set the maximum number of students or occupants this space can accommodate.</p>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        <button type="button" className={secondaryButton} onClick={onCancel}>Cancel</button>
        <button type="submit" className={primaryButton} disabled={busy || name.trim().length < 2 || (capacity.trim() !== "" && (!Number.isInteger(Number(capacity)) || Number(capacity) < 1 || Number(capacity) > 5000))}>
          {busy ? "Saving…" : initial ? "Save changes" : "Create room"}
        </button>
      </div>
    </form>
  );
}

function AvailabilityForm({
  initial,
  busy,
  onCancel,
  onSubmit,
}: {
  initial?: TimetableRoomAvailability;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (input: CreateRoomAvailabilityInput) => void;
}) {
  const [dayOfWeek, setDayOfWeek] = useState<TimetableRoomDay>(initial?.dayOfWeek ?? "MONDAY");
  const [startTime, setStartTime] = useState(initial?.startTime ?? "10:00");
  const [endTime, setEndTime] = useState(initial?.endTime ?? "12:00");
  const [reason, setReason] = useState(initial?.reason ?? "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ dayOfWeek, startTime, endTime, reason: reason.trim() || null });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className={labelClass} htmlFor="availability-day">Day</label>
        <select id="availability-day" className={inputClass} value={dayOfWeek} onChange={(event) => setDayOfWeek(event.target.value as TimetableRoomDay)}>
          {DAYS.map((day) => <option key={day.value} value={day.value}>{day.label}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="availability-start">Unavailable from</label>
          <input id="availability-start" className={inputClass} type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} required />
        </div>
        <div>
          <label className={labelClass} htmlFor="availability-end">Unavailable until</label>
          <input id="availability-end" className={inputClass} type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} required />
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor="availability-reason">Reason <span className="font-normal text-slate-400">(optional)</span></label>
        <input id="availability-reason" className={inputClass} value={reason} onChange={(event) => setReason(event.target.value)} maxLength={240} placeholder="e.g. Weekly staff meeting" />
      </div>
      {startTime >= endTime ? <p className="text-xs font-medium text-rose-600">The end time must be later than the start time.</p> : null}
      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        <button type="button" className={secondaryButton} onClick={onCancel}>Cancel</button>
        <button type="submit" className={primaryButton} disabled={busy || startTime >= endTime}>{busy ? "Saving…" : initial ? "Save window" : "Add unavailable window"}</button>
      </div>
    </form>
  );
}

export default function TimetableRoomsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [page, setPage] = useState(1);
  const [roomModal, setRoomModal] = useState<"create" | "edit" | null>(null);
  const [editingRoom, setEditingRoom] = useState<TimetableRoom | null>(null);
  const [availabilityRoomId, setAvailabilityRoomId] = useState<string | null>(null);
  const [availabilityEditor, setAvailabilityEditor] = useState<TimetableRoomAvailability | null>(null);
  const [showAvailabilityForm, setShowAvailabilityForm] = useState(false);

  const query = useMemo(() => ({
    search: search.trim() || undefined,
    isActive: statusFilter === "all" ? undefined : statusFilter === "active",
    page,
    limit: 12,
  }), [search, statusFilter, page]);

  const roomsQuery = useTimetableRooms(query);
  const selectedRoomQuery = useTimetableRoom(availabilityRoomId ?? "");
  const createRoom = useCreateTimetableRoom();
  const updateRoom = useUpdateTimetableRoom();
  const createAvailability = useCreateRoomAvailability(availabilityRoomId ?? "");
  const updateAvailability = useUpdateRoomAvailability(availabilityRoomId ?? "");
  const deleteAvailability = useDeleteRoomAvailability(availabilityRoomId ?? "");

  const rooms = roomsQuery.data?.items ?? [];
  const total = roomsQuery.data?.pagination.total ?? 0;
  const activeOnPage = rooms.filter((room) => room.isActive).length;
  const capacityOnPage = rooms.reduce((sum, room) => sum + (room.capacity ?? 0), 0);

  function openCreateRoom() {
    setEditingRoom(null);
    setRoomModal("create");
  }

  function openEditRoom(room: TimetableRoom) {
    setEditingRoom(room);
    setRoomModal("edit");
  }

  function submitRoom(input: CreateTimetableRoomInput | UpdateTimetableRoomInput) {
    if (roomModal === "edit" && editingRoom) {
      updateRoom.mutate(
        { roomId: editingRoom.id, input: input as UpdateTimetableRoomInput },
        { onSuccess: () => setRoomModal(null) },
      );
      return;
    }
    createRoom.mutate(input as CreateTimetableRoomInput, {
      onSuccess: () => {
        setRoomModal(null);
        setPage(1);
      },
    });
  }

  function toggleRoom(room: TimetableRoom) {
    updateRoom.mutate({ roomId: room.id, input: { isActive: !room.isActive } });
  }

  function submitAvailability(input: CreateRoomAvailabilityInput) {
    if (!availabilityRoomId) return;
    if (availabilityEditor) {
      updateAvailability.mutate(
        { availabilityId: availabilityEditor.id, input },
        { onSuccess: () => { setAvailabilityEditor(null); setShowAvailabilityForm(false); } },
      );
      return;
    }
    createAvailability.mutate(input, {
      onSuccess: () => setShowAvailabilityForm(false),
    });
  }

  function closeAvailability() {
    setAvailabilityRoomId(null);
    setAvailabilityEditor(null);
    setShowAvailabilityForm(false);
  }

  return (
    <main className="min-h-full bg-slate-50/70 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" /> Timetable management
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Classrooms & spaces</h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">Manage teaching spaces, set room capacities and define recurring periods when a room cannot be booked.</p>
          </div>
          <button type="button" onClick={openCreateRoom} className={`${primaryButton} w-full sm:w-auto`}>
            <span className="text-lg leading-none">+</span> Add room
          </button>
        </div>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Total rooms</p>
              <span className="rounded-xl bg-blue-50 p-2.5 text-blue-700"><BuildingIcon /></span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950">{roomsQuery.isLoading ? "—" : total}</p>
            <p className="mt-1 text-xs text-slate-400">Across this school</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Active on this page</p>
              <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700"><span className="block h-5 w-5 rounded-full border-[3px] border-current" /></span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950">{roomsQuery.isLoading ? "—" : activeOnPage}</p>
            <p className="mt-1 text-xs text-slate-400">Available for new timetable assignments</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Listed capacity</p>
              <span className="rounded-xl bg-violet-50 p-2.5 text-violet-700"><UsersIcon className="h-5 w-5" /></span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950">{roomsQuery.isLoading ? "—" : capacityOnPage.toLocaleString()}</p>
            <p className="mt-1 text-xs text-slate-400">Combined capacity of rooms on this page</p>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <h2 className="font-semibold text-slate-950">Room directory</h2>
              <p className="mt-0.5 text-xs text-slate-500">Search and manage spaces registered to your school.</p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <div className="relative min-w-0 flex-1 sm:w-64">
                <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path strokeLinecap="round" d="m16 16 4.2 4.2" /></svg>
                <input aria-label="Search rooms" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" placeholder="Search room name…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
              </div>
              <select aria-label="Filter by room status" className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value as typeof statusFilter); setPage(1); }}>
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {roomsQuery.isLoading ? (
            <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3 sm:p-5">
              {Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-48 animate-pulse rounded-2xl bg-slate-100" />)}
            </div>
          ) : roomsQuery.isError ? (
            <div className="p-10 text-center">
              <p className="font-semibold text-slate-900">We couldn't load your rooms.</p>
              <p className="mt-1 text-sm text-slate-500">Check your connection and try again.</p>
              <button type="button" className={`${secondaryButton} mt-4`} onClick={() => void roomsQuery.refetch()}>Try again</button>
            </div>
          ) : rooms.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><BuildingIcon className="h-7 w-7" /></span>
              <h3 className="mt-4 font-semibold text-slate-950">{search || statusFilter !== "all" ? "No matching rooms" : "No rooms added yet"}</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">{search || statusFilter !== "all" ? "Try changing your search or filter." : "Add your classrooms, laboratories, halls and other teaching spaces to prepare for timetable planning."}</p>
              {!search && statusFilter === "all" ? <button type="button" className={`${primaryButton} mt-5`} onClick={openCreateRoom}>Add your first room</button> : null}
            </div>
          ) : (
            <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3 sm:p-5">
              {rooms.map((room) => (
                <article key={room.id} className="group flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700"><BuildingIcon className="h-5 w-5" /></span>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${room.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${room.isActive ? "bg-emerald-500" : "bg-slate-400"}`} />{room.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <h3 className="mt-4 truncate text-base font-semibold text-slate-950" title={room.name}>{room.name}</h3>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Capacity</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">{room.capacity === null ? "Not set" : `${room.capacity} people`}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Unavailable</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">{room.availabilityBlocks.length} time windows</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                    <ClockIcon />
                    <span>{room._count.entries} timetable {room._count.entries === 1 ? "assignment" : "assignments"}</span>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4 mt-5">
                    <button type="button" className={`${secondaryButton} flex-1 px-2.5 py-2 text-xs`} onClick={() => { setAvailabilityRoomId(room.id); setAvailabilityEditor(null); setShowAvailabilityForm(false); }}>Availability</button>
                    <button type="button" className={`${secondaryButton} px-3 py-2 text-xs`} onClick={() => openEditRoom(room)}>Edit</button>
                    <button type="button" className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${room.isActive ? "text-rose-600 hover:bg-rose-50" : "text-emerald-700 hover:bg-emerald-50"}`} onClick={() => toggleRoom(room)} disabled={updateRoom.isPending}>
                      {room.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {roomsQuery.data && roomsQuery.data.pagination.totalPages > 1 ? (
            <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-xs text-slate-500">Page {page} of {roomsQuery.data.pagination.totalPages} · {total} rooms</p>
              <div className="flex gap-2">
                <button type="button" className={secondaryButton} disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>
                <button type="button" className={secondaryButton} disabled={page >= roomsQuery.data.pagination.totalPages} onClick={() => setPage((current) => current + 1)}>Next</button>
              </div>
            </div>
          ) : null}
        </section>

        <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:flex sm:items-start sm:gap-3 sm:p-5">
          <span className="mb-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-blue-700 shadow-sm sm:mb-0">i</span>
          <div>
            <p className="text-sm font-semibold text-slate-900">How room availability works</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">Rooms are bookable by default. Add recurring unavailable windows for maintenance, meetings or other fixed commitments. SchoolOS prevents overlapping windows and checks existing draft or published lessons before accepting a block.</p>
          </div>
        </div>
      </div>

      {roomModal ? (
        <ModalShell
          title={roomModal === "create" ? "Add a room" : "Edit room"}
          description={roomModal === "create" ? "Register a classroom or shared learning space." : "Update the room details used during timetable planning."}
          onClose={() => setRoomModal(null)}
        >
          <RoomForm
            initial={editingRoom ?? undefined}
            busy={createRoom.isPending || updateRoom.isPending}
            onCancel={() => setRoomModal(null)}
            onSubmit={submitRoom}
          />
        </ModalShell>
      ) : null}

      {availabilityRoomId ? (
        <ModalShell
          title="Room availability"
          description={selectedRoomQuery.data ? `Recurring unavailable windows for ${selectedRoomQuery.data.name}. All other times remain available for scheduling.` : "Manage recurring unavailable windows for this room."}
          onClose={closeAvailability}
          wide
        >
          {selectedRoomQuery.isLoading ? <div className="space-y-3"><div className="h-12 animate-pulse rounded-xl bg-slate-100" /><div className="h-24 animate-pulse rounded-xl bg-slate-100" /></div> : selectedRoomQuery.isError || !selectedRoomQuery.data ? (
            <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">Unable to load this room. Close this panel and try again.</div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{selectedRoomQuery.data.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{selectedRoomQuery.data.capacity === null ? "Capacity not specified" : `Capacity: ${selectedRoomQuery.data.capacity}`} · {selectedRoomQuery.data.isActive ? "Active room" : "Inactive room"}</p>
                </div>
                <button type="button" className={primaryButton} disabled={!selectedRoomQuery.data.isActive} onClick={() => { setAvailabilityEditor(null); setShowAvailabilityForm(true); }}>+ Add unavailable window</button>
              </div>

              {showAvailabilityForm ? (
                <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 sm:p-5">
                  <h3 className="mb-4 font-semibold text-slate-900">{availabilityEditor ? "Edit unavailable window" : "Add unavailable window"}</h3>
                  <AvailabilityForm
                    key={availabilityEditor?.id ?? "new-availability"}
                    initial={availabilityEditor ?? undefined}
                    busy={createAvailability.isPending || updateAvailability.isPending}
                    onCancel={() => { setAvailabilityEditor(null); setShowAvailabilityForm(false); }}
                    onSubmit={submitAvailability}
                  />
                </div>
              ) : null}

              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-slate-900">Unavailable windows</h3>
                  <span className="text-xs text-slate-500">{selectedRoomQuery.data.availabilityBlocks.length} configured</span>
                </div>
                {selectedRoomQuery.data.availabilityBlocks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-9 text-center">
                    <ClockIcon className="mx-auto h-6 w-6 text-slate-400" />
                    <p className="mt-2 text-sm font-medium text-slate-800">No unavailable windows</p>
                    <p className="mt-1 text-xs text-slate-500">This room is available throughout the configured school week.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedRoomQuery.data.availabilityBlocks.map((block) => (
                      <div key={block.id} className={`flex flex-col gap-3 rounded-xl border px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between ${block.isActive ? "border-amber-100 bg-amber-50/50" : "border-slate-200 bg-slate-50 opacity-75"}`}>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-slate-900">{dayLabel(block.dayOfWeek)}</p>
                            <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-slate-700">{block.startTime}–{block.endTime}</span>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${block.isActive ? "bg-amber-100 text-amber-800" : "bg-slate-200 text-slate-600"}`}>{block.isActive ? "Blocked" : "Inactive"}</span>
                          </div>
                          {block.reason ? <p className="mt-1 truncate text-xs text-slate-500">{block.reason}</p> : null}
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-1.5">
                          <button type="button" className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white" onClick={() => { setAvailabilityEditor(block); setShowAvailabilityForm(true); }}>Edit</button>
                          <button type="button" className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-white" disabled={updateAvailability.isPending} onClick={() => updateAvailability.mutate({ availabilityId: block.id, input: { isActive: !block.isActive } })}>{block.isActive ? "Enable" : "Block"}</button>
                          <button type="button" className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-white" disabled={deleteAvailability.isPending} onClick={() => { if (window.confirm("Remove this unavailable window?")) deleteAvailability.mutate(block.id); }}>Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </ModalShell>
      ) : null}
    </main>
  );
}
