import React, { useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  Bell,
  Bus,
  Clock,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Send,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { SCHOOL_CAMPUS_COORDS } from '../data/schoolData';
import { BusStop, RouteStatus } from '../types/school';

const ROUTE_STATUSES: RouteStatus[] = ['On Route', 'At School', 'Scheduled', 'Delayed'];
const GMP_ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

export function TransportView() {
  const {
    transportRoutes,
    students,
    userProfile,
    updateRouteStatus,
    updateBusLiveLocation,
    addBusRoute,
    assignStudentBus,
    sendBusNotification,
  } = useSchool();

  const role = userProfile?.role ?? 'parent';
  const canEditBuses = role === 'admin' || role === 'principal';
  const canSendAlerts = role === 'admin' || role === 'principal' || role === 'teacher';

  const visibleRoutes = useMemo(() => {
    if (role === 'parent' || role === 'student') {
      const studentBusIds = new Set(
        students.map((s) => s.busRouteId).filter((id): id is string => Boolean(id))
      );
      if (studentBusIds.size > 0) {
        return transportRoutes.filter((r) => studentBusIds.has(r.id));
      }
    }
    return transportRoutes;
  }, [transportRoutes, students, role]);

  const [selectedRouteId, setSelectedRouteId] = useState<string>('');
  const [selectedStopPin, setSelectedStopPin] = useState<BusStop | 'bus' | 'campus' | null>(null);

  // Add Bus Route Modal
  const [isAddBusOpen, setIsAddBusOpen] = useState(false);
  const [savingBus, setSavingBus] = useState(false);
  const [code, setCode] = useState('RT-06');
  const [name, setName] = useState('');
  const [busNumber, setBusNumber] = useState('MH-12-VP-');
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('+91 98220 ');
  const [conductorName, setConductorName] = useState('');
  const [conductorPhone, setConductorPhone] = useState('+91 98230 ');
  const [capacity, setCapacity] = useState('40');
  const [departureTime, setDepartureTime] = useState('07:05 AM');
  const [etaSchool, setEtaSchool] = useState('07:55 AM');
  const [firstStopName, setFirstStopName] = useState('Swargate Stand');
  const [secondStopName, setSecondStopName] = useState('Tilak Road Chowk');

  // Assign Student to Bus state
  const [studentToAssign, setStudentToAssign] = useState('');
  const [assigningStudent, setAssigningStudent] = useState(false);

  // Notification Modal state
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);
  const [notifyType, setNotifyType] = useState<'bus_arrival' | 'bus_delay'>('bus_arrival');
  const [notifyMsg, setNotifyMsg] = useState('');
  const [sendingAlert, setSendingAlert] = useState(false);

  const selectedRoute = useMemo(
    () => visibleRoutes.find((r) => r.id === selectedRouteId) ?? visibleRoutes[0],
    [visibleRoutes, selectedRouteId]
  );

  const routeStudents = useMemo(() => {
    if (!selectedRoute) return [];
    return students.filter((s) => s.busRouteId === selectedRoute.id);
  }, [students, selectedRoute]);

  const unassignedOrOtherStudents = useMemo(() => {
    if (!selectedRoute) return [];
    return students.filter((s) => s.busRouteId !== selectedRoute.id);
  }, [students, selectedRoute]);

  const totalSeatsUsed = useMemo(
    () => visibleRoutes.reduce((sum, r) => sum + r.assignedStudents, 0),
    [visibleRoutes]
  );

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || '';

  const handleAddBusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !busNumber.trim() || !driverName.trim()) return;
    setSavingBus(true);
    try {
      await addBusRoute({
        code,
        name,
        busNumber,
        driverName,
        driverPhone,
        conductorName: conductorName || 'Assigned Conductor',
        conductorPhone,
        capacity: Number(capacity) || 40,
        departureTime,
        etaSchool,
        currentLat: 18.515,
        currentLng: 73.852,
        stops: [
          {
            name: firstStopName || 'Pickup Point 1',
            pickupTime: departureTime,
            dropTime: '02:45 PM',
            studentsCount: 8,
            lat: 18.5018,
            lng: 73.8636,
          },
          {
            name: secondStopName || 'Pickup Point 2',
            pickupTime: '07:25 AM',
            dropTime: '02:30 PM',
            studentsCount: 10,
            lat: 18.5112,
            lng: 73.8504,
          },
        ],
      });
      setIsAddBusOpen(false);
      setName('');
      setDriverName('');
      setConductorName('');
    } finally {
      setSavingBus(false);
    }
  };

  const handleAssignStudent = async () => {
    if (!selectedRoute || !studentToAssign) return;
    setAssigningStudent(true);
    try {
      await assignStudentBus(studentToAssign, selectedRoute.id);
      setStudentToAssign('');
    } finally {
      setAssigningStudent(false);
    }
  };

  const handleMoveBusToStop = async (stop: BusStop) => {
    if (!selectedRoute) return;
    await updateBusLiveLocation(selectedRoute.id, stop.lat, stop.lng, 0, '');
  };

  const handleOpenAlertModal = (type: 'bus_arrival' | 'bus_delay') => {
    if (!selectedRoute) return;
    setNotifyType(type);
    setNotifyMsg(
      type === 'bus_delay'
        ? `Bus ${selectedRoute.busNumber} (${selectedRoute.name}) is delayed by approx. 10 minutes due to traffic. Driver: ${selectedRoute.driverName}.`
        : `Bus ${selectedRoute.busNumber} (${selectedRoute.name}) is arriving on schedule. Next campus ETA: ${selectedRoute.etaSchool}.`
    );
    setIsNotifyOpen(true);
  };

  const handleSendAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoute || !notifyMsg.trim()) return;
    setSendingAlert(true);
    try {
      await sendBusNotification(selectedRoute, notifyType, notifyMsg);
      if (notifyType === 'bus_delay') {
        await updateBusLiveLocation(
          selectedRoute.id,
          selectedRoute.currentLat,
          selectedRoute.currentLng,
          10,
          notifyMsg
        );
      }
      setIsNotifyOpen(false);
    } finally {
      setSendingAlert(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Module Hero Header: Sky Blue */}
      <div className="vp-card p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-sky-400 to-[#0EA5E9] text-white grid place-items-center shrink-0 shadow-md shadow-sky-500/25">
            <Bus className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              School Bus Management & Live GPS
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
              {visibleRoutes.length} active school buses · {totalSeatsUsed} students enrolled · Live pickup & drop tracking
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full sm:w-auto">
          {canEditBuses && (
            <button
              type="button"
              onClick={() => setIsAddBusOpen(true)}
              className="vp-btn-lift inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-[#0EA5E9] hover:brightness-110 text-white text-sm font-semibold shadow-sm shadow-sky-500/25 whitespace-nowrap w-full sm:w-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add School Bus</span>
            </button>
          )}
        </div>
      </div>

      {visibleRoutes.length === 0 ? (
        <div className="vp-card p-10 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-white">
            No school bus routes linked to your account yet.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Contact the school transport office to assign a bus route to your student profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Routes List */}
          <div className="vp-card divide-y divide-slate-200/60 dark:divide-slate-800 overflow-hidden shadow-sm">
            {visibleRoutes.map((route) => {
              const isSelected = selectedRoute?.id === route.id;
              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => {
                    setSelectedRouteId(route.id);
                    setSelectedStopPin(null);
                  }}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50/80 dark:bg-sky-950/40'
                      : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {route.code} · {route.busNumber}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        route.status === 'On Route'
                          ? 'text-teal-700 dark:text-teal-400'
                          : route.status === 'At School'
                          ? 'text-sky-700 dark:text-sky-300'
                          : route.status === 'Delayed'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-orange-600 dark:text-amber-400'
                      }`}
                    >
                      {route.status}
                    </span>
                  </div>
                  <div className="font-display text-sm font-semibold text-slate-900 dark:text-white mt-1">
                    {route.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    Driver: {route.driverName} · Conductor: {route.conductorName || 'Assigned'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Route Details + Google Map */}
          {selectedRoute && (
            <div className="lg:col-span-2 space-y-6">
              {/* Live Google Map Card */}
              <div className="vp-card p-5 space-y-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
                      <Navigation className="w-3.5 h-3.5" />
                      <span>LIVE GPS TRACKER · {selectedRoute.busNumber}</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                      {selectedRoute.name}
                    </h2>
                  </div>

                  {canSendAlerts && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleOpenAlertModal('bus_arrival')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white text-xs font-semibold shadow-xs cursor-pointer"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        <span>Notify Arrival</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenAlertModal('bus_delay')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-semibold shadow-xs cursor-pointer"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Report Delay</span>
                      </button>
                    </div>
                  )}
                </div>

                {selectedRoute.status === 'Delayed' && selectedRoute.delayNote && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      <strong>Delay Notice ({selectedRoute.delayMinutes} min):</strong>{' '}
                      {selectedRoute.delayNote}
                    </span>
                  </div>
                )}

                <div className="h-[280px] sm:h-[360px] w-full rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-800 relative">
                  {mapsApiKey ? (
                    <APIProvider apiKey={mapsApiKey}>
                      <GoogleMap
                        key={selectedRoute.id}
                        mapId="DEMO_MAP_ID"
                        internalUsageAttributionIds={GMP_ATTRIBUTION_IDS}
                        defaultCenter={{
                          lat: selectedRoute.currentLat,
                          lng: selectedRoute.currentLng,
                        }}
                        defaultZoom={13}
                        gestureHandling="cooperative"
                        className="w-full h-full"
                      >
                        {/* Campus Marker */}
                        <AdvancedMarker
                          position={{
                            lat: SCHOOL_CAMPUS_COORDS.lat,
                            lng: SCHOOL_CAMPUS_COORDS.lng,
                          }}
                          title={SCHOOL_CAMPUS_COORDS.name}
                          onClick={() => setSelectedStopPin('campus')}
                        >
                          <Pin background="#4f46e5" borderColor="#312e81" glyphColor="#ffffff" />
                        </AdvancedMarker>

                        {/* Stop Markers */}
                        {selectedRoute.stops.map((stop) => (
                          <AdvancedMarker
                            key={stop.name}
                            position={{ lat: stop.lat, lng: stop.lng }}
                            title={stop.name}
                            onClick={() => setSelectedStopPin(stop)}
                          >
                            <Pin background="#0ea5e9" borderColor="#0369a1" glyphColor="#ffffff" />
                          </AdvancedMarker>
                        ))}

                        {/* Live Bus Marker */}
                        <AdvancedMarker
                          position={{
                            lat: selectedRoute.currentLat,
                            lng: selectedRoute.currentLng,
                          }}
                          title={`${selectedRoute.code} Live Position`}
                          onClick={() => setSelectedStopPin('bus')}
                        >
                          <Pin
                            background={selectedRoute.status === 'Delayed' ? '#e11d48' : '#f97316'}
                            borderColor="#9a3412"
                            glyphColor="#ffffff"
                            scale={1.25}
                          />
                        </AdvancedMarker>

                        {selectedStopPin === 'campus' && (
                          <InfoWindow
                            position={{
                              lat: SCHOOL_CAMPUS_COORDS.lat,
                              lng: SCHOOL_CAMPUS_COORDS.lng,
                            }}
                            onCloseClick={() => setSelectedStopPin(null)}
                          >
                            <div className="text-xs text-slate-900 p-1">
                              <div className="font-bold">{SCHOOL_CAMPUS_COORDS.name}</div>
                              <div className="text-slate-600">Campus Arrival Target: {selectedRoute.etaSchool}</div>
                            </div>
                          </InfoWindow>
                        )}

                        {selectedStopPin === 'bus' && (
                          <InfoWindow
                            position={{
                              lat: selectedRoute.currentLat,
                              lng: selectedRoute.currentLng,
                            }}
                            onCloseClick={() => setSelectedStopPin(null)}
                          >
                            <div className="text-xs text-slate-900 p-1 space-y-0.5">
                              <div className="font-bold">
                                {selectedRoute.code} · {selectedRoute.busNumber}
                              </div>
                              <div>Status: {selectedRoute.status}</div>
                              <div>Driver: {selectedRoute.driverName}</div>
                              <div>Conductor: {selectedRoute.conductorName}</div>
                            </div>
                          </InfoWindow>
                        )}

                        {selectedStopPin &&
                          selectedStopPin !== 'bus' &&
                          selectedStopPin !== 'campus' && (
                            <InfoWindow
                              position={{ lat: selectedStopPin.lat, lng: selectedStopPin.lng }}
                              onCloseClick={() => setSelectedStopPin(null)}
                            >
                              <div className="text-xs text-slate-900 p-1 space-y-0.5">
                                <div className="font-bold">{selectedStopPin.name}</div>
                                <div>Pickup: {selectedStopPin.pickupTime}</div>
                                <div>Drop: {selectedStopPin.dropTime}</div>
                                <div>Students: {selectedStopPin.studentsCount}</div>
                              </div>
                            </InfoWindow>
                          )}
                      </GoogleMap>
                    </APIProvider>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-xs text-slate-600 dark:text-slate-300 space-y-2">
                      <MapPin className="w-8 h-8 text-sky-500" />
                      <div className="font-semibold text-sm text-slate-900 dark:text-white">
                        Live GPS Position: {selectedRoute.currentLat.toFixed(4)},{' '}
                        {selectedRoute.currentLng.toFixed(4)}
                      </div>
                      <p>
                        Google Maps key loading — restart server if newly provisioned so{' '}
                        <code>VITE_GOOGLE_MAPS_API_KEY</code> is active.
                      </p>
                    </div>
                  )}
                </div>

                {/* Quick Live GPS Checkpoint Buttons for Admin/Principal */}
                {canEditBuses && (
                  <div className="flex items-center gap-2 flex-wrap pt-1">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Update Live GPS Checkpoint:
                    </span>
                    {selectedRoute.stops.map((stop) => (
                      <button
                        key={stop.name}
                        type="button"
                        onClick={() => handleMoveBusToStop(stop)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-950/60 text-[11px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        @ {stop.name}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateBusLiveLocation(
                          selectedRoute.id,
                          SCHOOL_CAMPUS_COORDS.lat,
                          SCHOOL_CAMPUS_COORDS.lng,
                          0,
                          ''
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer"
                    >
                      @ School Campus
                    </button>
                  </div>
                )}
              </div>

              {/* Bus Details & Staff Card */}
              <div className="vp-card p-6 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/70 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-mono-num text-sky-700 dark:text-sky-400 font-semibold">
                      {selectedRoute.code} · {selectedRoute.busNumber}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                      Route Crew, Pickup & Drop Schedule
                    </h3>
                  </div>

                  {canEditBuses && (
                    <div
                      role="group"
                      aria-label="Update route status"
                      className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/90 rounded-xl self-start flex-wrap"
                    >
                      {ROUTE_STATUSES.map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => updateRouteStatus(selectedRoute.id, status)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                            selectedRoute.status === status
                              ? 'bg-gradient-to-r from-sky-400 to-[#0EA5E9] text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Key Route Metadata: Driver, Conductor, Schedule, Occupancy */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <Bus className="w-4 h-4 text-sky-600 dark:text-sky-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Driver</div>
                      <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                        {selectedRoute.driverName}
                      </div>
                      <div className="font-mono-num text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3" />
                        <span>{selectedRoute.driverPhone}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <UserCheck className="w-4 h-4 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Conductor</div>
                      <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                        {selectedRoute.conductorName || 'Not assigned'}
                      </div>
                      <div className="font-mono-num text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3" />
                        <span>{selectedRoute.conductorPhone || '—'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Schedule</div>
                      <div className="font-mono-num font-semibold text-slate-900 dark:text-white mt-0.5">
                        Departs {selectedRoute.departureTime}
                      </div>
                      <div className="font-mono-num text-slate-600 dark:text-slate-400 mt-0.5">
                        Campus ETA {selectedRoute.etaSchool}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Users className="w-4 h-4 text-teal-600 dark:text-teal-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Occupancy</div>
                      <div className="font-mono-num font-semibold text-slate-900 dark:text-white mt-0.5">
                        {selectedRoute.assignedStudents} / {selectedRoute.capacity} seats
                      </div>
                      <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                        {Math.max(0, selectedRoute.capacity - selectedRoute.assignedStudents)} available
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stops Table */}
                <div>
                  <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <span>Pickup & drop-off points</span>
                  </h4>
                  <div className="border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-x-auto vp-scroll">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold">
                          <th className="py-2.5 px-3">Stop name</th>
                          <th className="py-2.5 px-3">Morning pickup</th>
                          <th className="py-2.5 px-3">Afternoon drop</th>
                          <th className="py-2.5 px-3 text-right">Riders</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {selectedRoute.stops.map((stop) => (
                          <tr
                            key={stop.name}
                            onClick={() => setSelectedStopPin(stop)}
                            className="hover:bg-sky-50/40 dark:hover:bg-slate-800/40 cursor-pointer"
                          >
                            <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white">
                              {stop.name}
                            </td>
                            <td className="py-2.5 px-3 font-mono-num text-slate-600 dark:text-slate-300">
                              {stop.pickupTime}
                            </td>
                            <td className="py-2.5 px-3 font-mono-num text-slate-600 dark:text-slate-300">
                              {stop.dropTime}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-slate-900 dark:text-white">
                              {stop.studentsCount}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Assigned Students + Assign Student Control */}
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Assigned students ({routeStudents.length})
                    </h4>

                    {canEditBuses && unassignedOrOtherStudents.length > 0 && (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                        <select
                          value={studentToAssign}
                          onChange={(e) => setStudentToAssign(e.target.value)}
                          className="min-w-0 flex-1 sm:flex-initial px-2.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        >
                          <option value="">Assign student to {selectedRoute.code}...</option>
                          {unassignedOrOtherStudents.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.name} ({st.className})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={!studentToAssign || assigningStudent}
                          onClick={handleAssignStudent}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-[#0EA5E9] disabled:opacity-50 text-white text-xs font-semibold shrink-0 cursor-pointer"
                        >
                          {assigningStudent ? 'Saving...' : 'Assign'}
                        </button>
                      </div>
                    )}
                  </div>

                  {routeStudents.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No students in your visible roster are currently assigned to this bus.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200/60 dark:divide-slate-800 border-t border-slate-200/60 dark:border-slate-800">
                      {routeStudents.map((st) => (
                        <div key={st.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <span className="font-medium text-slate-900 dark:text-white">
                              {st.name}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400 ml-2">
                              {st.className} · Roll #{st.rollNo}
                            </span>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-3">
                            <span className="font-mono-num text-slate-500 dark:text-slate-400">
                              {st.guardianPhone}
                            </span>
                            {canEditBuses && (
                              <button
                                type="button"
                                onClick={() => assignStudentBus(st.id, null)}
                                className="text-rose-600 dark:text-rose-400 hover:underline py-1 cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Bus Modal */}
      {isAddBusOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddBusOpen(false);
          }}
        >
          <form
            onSubmit={handleAddBusSubmit}
            className="vp-modal max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[90dvh] vp-scroll"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Add School Bus & Crew
              </h2>
              <button
                type="button"
                onClick={() => setIsAddBusOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Route Code
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Bus Registration No.
                </label>
                <input
                  type="text"
                  required
                  value={busNumber}
                  onChange={(e) => setBusNumber(e.target.value)}
                  placeholder="MH-12-VP-1180"
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Route Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Swargate – Bibwewadi Express"
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Driver Name
                </label>
                <input
                  type="text"
                  required
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Driver Phone
                </label>
                <input
                  type="text"
                  required
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Conductor Name
                </label>
                <input
                  type="text"
                  required
                  value={conductorName}
                  onChange={(e) => setConductorName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Conductor Phone
                </label>
                <input
                  type="text"
                  required
                  value={conductorPhone}
                  onChange={(e) => setConductorPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  First Pickup Point
                </label>
                <input
                  type="text"
                  value={firstStopName}
                  onChange={(e) => setFirstStopName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Second Pickup Point
                </label>
                <input
                  type="text"
                  value={secondStopName}
                  onChange={(e) => setSecondStopName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Seat Capacity
                </label>
                <input
                  type="number"
                  min={10}
                  max={80}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Departure
                  </label>
                  <input
                    type="text"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-mono-num rounded-xl vp-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Campus ETA
                  </label>
                  <input
                    type="text"
                    value={etaSchool}
                    onChange={(e) => setEtaSchool(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-mono-num rounded-xl vp-input"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddBusOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingBus}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-[#0EA5E9] text-white text-xs font-semibold cursor-pointer"
              >
                {savingBus && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Bus Route</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Parent Arrival / Delay Notification Modal */}
      {isNotifyOpen && selectedRoute && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsNotifyOpen(false);
          }}
        >
          <form
            onSubmit={handleSendAlert}
            className="vp-modal max-w-md w-full p-6 space-y-4 shadow-xl max-h-[90dvh] vp-scroll"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {notifyType === 'bus_delay' ? 'Send Bus Delay Alert' : 'Send Bus Arrival Alert'}
              </h2>
              <button
                type="button"
                onClick={() => setIsNotifyOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Instant notification for parents & students on <strong>{selectedRoute.code} · {selectedRoute.name}</strong>
            </p>

            <textarea
              rows={3}
              required
              value={notifyMsg}
              onChange={(e) => setNotifyMsg(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl vp-input"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsNotifyOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sendingAlert}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer ${
                  notifyType === 'bus_delay'
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500'
                    : 'bg-gradient-to-r from-teal-500 to-emerald-500'
                }`}
              >
                {sendingAlert ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Send to Parents</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
