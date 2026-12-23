import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  createStudentAuthCredential,
  db,
  googleProvider,
  handleFirestoreError,
  studentCodeToAuthEmail,
  testFirestoreConnection,
} from '../firebase';
import {
  INITIAL_EXAM_SCHEDULE,
  INITIAL_EXAM_SCORES,
  INITIAL_FEE_RECORDS,
  INITIAL_GALLERY_MEDIA,
  INITIAL_HOLIDAYS,
  INITIAL_HOMEWORK,
  INITIAL_NOTICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
  INITIAL_TRANSPORT_ROUTES,
} from '../data/schoolData';
import { addDaysToIsoDate, getISTSnapshot } from '../utils/istTime';
import {
  AttendanceStatus,
  BusStop,
  ExamScheduleItem,
  FeeRecord,
  GalleryCategory,
  GalleryMediaItem,
  HolidayItem,
  HomeworkItem,
  ModuleId,
  NoticeCategory,
  NoticeItem,
  NotificationAudienceScope,
  NotificationType,
  RouteStatus,
  SchoolMetrics,
  SchoolNotification,
  Student,
  StudentExamScore,
  Teacher,
  TeacherStatus,
  TransportRoute,
  UserProfile,
  UserRole,
} from '../types/school';

export interface NewStudentInput {
  name: string;
  rollNo: number;
  className: string;
  gender: 'Male' | 'Female';
  guardianName: string;
  guardianPhone: string;
  busRouteId: string | null;
  studentCode?: string;
}

export interface NewNoticeInput {
  title: string;
  audience: string;
  category: NoticeCategory;
  body: string;
  pinned?: boolean;
}

export interface NewExamInput {
  examName: string;
  classGroup: string;
  subject: string;
  date: string;
  timeSlot: string;
  room: string;
  maxMarks: number;
}

export interface NewTeacherInput {
  name: string;
  subject: string;
  department: Teacher['department'];
  classTeacherOf: string | null;
  qualification: string;
  experienceYears: number;
  phone: string;
  email: string;
}

export interface NewBusRouteInput {
  code: string;
  name: string;
  busNumber: string;
  driverName: string;
  driverPhone: string;
  conductorName: string;
  conductorPhone: string;
  capacity: number;
  departureTime: string;
  etaSchool: string;
  currentLat: number;
  currentLng: number;
  stops: BusStop[];
}

export interface NewHolidayInput {
  title: string;
  date: string;
  endDate: string;
  reason: string;
  description: string;
  isEmergency: boolean;
  targetAudience: string;
  sendNotification: boolean;
}

export interface NewGalleryMediaInput {
  title: string;
  eventName: string;
  eventCategory: GalleryCategory;
  className: string;
  eventDate: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  caption: string;
  aiDescription: string;
  isAiGenerated: boolean;
  allowParentView: boolean;
  allowStudentView: boolean;
  allowParentDownload: boolean;
  allowStudentDownload: boolean;
}

export interface NewHomeworkInput {
  className: string;
  subject: string;
  title: string;
  description: string;
  dueDate: string;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface SchoolContextValue {
  authReady: boolean;
  loadingData: boolean;
  firebaseUser: User | null;
  userProfile: UserProfile | null;
  allUsers: UserProfile[];
  toast: ToastMessage | null;
  showToast: (type: ToastMessage['type'], message: string) => void;
  clearToast: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithStudentId: (studentCode: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string>;
  canAccessModule: (moduleId: ModuleId) => boolean;
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  pendingOpenNoticeCompose: boolean;
  openNoticeComposer: () => void;
  consumeOpenNoticeCompose: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  students: Student[];
  teachers: Teacher[];
  feeRecords: FeeRecord[];
  examSchedule: ExamScheduleItem[];
  examScores: StudentExamScore[];
  notices: NoticeItem[];
  transportRoutes: TransportRoute[];
  holidays: HolidayItem[];
  galleryMedia: GalleryMediaItem[];
  notifications: SchoolNotification[];
  homework: HomeworkItem[];
  metrics: SchoolMetrics;
  addStudent: (input: NewStudentInput) => Promise<void>;
  assignStudentBus: (studentId: string, busRouteId: string | null) => Promise<void>;
  provisionStudentLogin: (student: Student, password: string) => Promise<void>;
  addTeacher: (input: NewTeacherInput) => Promise<void>;
  updateTeacherStatus: (teacherId: string, status: TeacherStatus) => Promise<void>;
  updateStudentAttendance: (studentId: string, status: AttendanceStatus) => Promise<void>;
  markClassAllPresent: (className: string) => Promise<void>;
  recordFeePayment: (feeId: string, method: 'UPI' | 'Card' | 'NetBanking' | 'Cash') => Promise<void>;
  updateExamScore: (
    scoreId: string,
    subject: 'mathematics' | 'science' | 'english' | 'socialStudies',
    value: number
  ) => Promise<void>;
  addExamSchedule: (input: NewExamInput) => Promise<void>;
  addHomework: (input: NewHomeworkInput) => Promise<void>;
  publishNotice: (input: NewNoticeInput) => Promise<void>;
  togglePinNotice: (noticeId: string) => Promise<void>;
  deleteNotice: (noticeId: string) => Promise<void>;
  addBusRoute: (input: NewBusRouteInput) => Promise<void>;
  updateBusRouteDetails: (routeId: string, patch: Partial<TransportRoute>) => Promise<void>;
  updateRouteStatus: (routeId: string, status: RouteStatus) => Promise<void>;
  updateBusLiveLocation: (routeId: string, lat: number, lng: number, delayMinutes?: number, delayNote?: string) => Promise<void>;
  sendBusNotification: (
    route: TransportRoute,
    type: 'bus_arrival' | 'bus_delay',
    customMessage: string
  ) => Promise<void>;
  declareHoliday: (input: NewHolidayInput) => Promise<void>;
  deleteHoliday: (holidayId: string) => Promise<void>;
  addGalleryMedia: (input: NewGalleryMediaInput) => Promise<void>;
  updateGalleryPermissions: (
    mediaId: string,
    perms: Pick<
      GalleryMediaItem,
      'allowParentView' | 'allowStudentView' | 'allowParentDownload' | 'allowStudentDownload'
    >
  ) => Promise<void>;
  deleteGalleryMedia: (mediaId: string) => Promise<void>;
  updateUserRoleAndAccess: (
    targetUid: string,
    updates: {
      role: UserRole;
      authorizedStudentIds: string[];
      linkedStudentId: string;
      linkedTeacherId: string;
      active: boolean;
    }
  ) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const SchoolContext = createContext<SchoolContextValue | null>(null);
const THEME_KEY = 'vidya_prime_theme';

function formatRupees(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function getPermittedModulesForRole(role: UserRole): ModuleId[] {
  switch (role) {
    case 'admin':
    case 'principal':
      return [
        'dashboard',
        'students',
        'teachers',
        'attendance',
        'fees',
        'exams',
        'notices',
        'transport',
        'holidays',
        'gallery',
        'assistant',
        'website',
      ];
    case 'teacher':
      return [
        'dashboard',
        'students',
        'teachers',
        'attendance',
        'exams',
        'notices',
        'transport',
        'holidays',
        'gallery',
        'assistant',
      ];
    case 'parent':
      return [
        'dashboard',
        'fees',
        'exams',
        'notices',
        'transport',
        'holidays',
        'gallery',
        'assistant',
      ];
    case 'student':
      return [
        'dashboard',
        'fees',
        'exams',
        'notices',
        'transport',
        'holidays',
        'gallery',
        'assistant',
      ];
  }
}

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [pendingOpenNoticeCompose, setPendingOpenNoticeCompose] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([]);
  const [examSchedule, setExamSchedule] = useState<ExamScheduleItem[]>([]);
  const [examScores, setExamScores] = useState<StudentExamScore[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [transportRoutes, setTransportRoutes] = useState<TransportRoute[]>([]);
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [galleryMedia, setGalleryMedia] = useState<GalleryMediaItem[]>([]);
  const [notifications, setNotifications] = useState<SchoolNotification[]>([]);
  const [homework, setHomework] = useState<HomeworkItem[]>([]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const openNoticeComposer = useCallback(() => {
    setPendingOpenNoticeCompose(true);
    setActiveModule('notices');
  }, []);

  const consumeOpenNoticeCompose = useCallback(() => {
    setPendingOpenNoticeCompose(false);
  }, []);

  const showToast = useCallback((type: ToastMessage['type'], message: string) => {
    setToast({ id: Date.now(), type, message });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Boot Firestore connection check
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  const seedDemoCollections = useCallback(
    async (uid: string, role: 'admin' | 'principal', displayName: string) => {
      const batch = writeBatch(db);

      for (const s of INITIAL_STUDENTS) {
        batch.set(doc(db, 'students', s.id), {
          ...s,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const t of INITIAL_TEACHERS) {
        batch.set(doc(db, 'teachers', t.id), {
          ...t,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const f of INITIAL_FEE_RECORDS) {
        batch.set(doc(db, 'feeRecords', f.id), {
          ...f,
          paidDate: f.paidDate ?? '',
          receiptNo: f.receiptNo ?? '',
          paymentMethod: f.paymentMethod ?? '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const ex of INITIAL_EXAM_SCHEDULE) {
        batch.set(doc(db, 'examSchedule', ex.id), {
          ...ex,
          createdAt: serverTimestamp(),
        });
      }

      for (const sc of INITIAL_EXAM_SCORES) {
        batch.set(doc(db, 'examScores', sc.id), {
          ...sc,
          updatedAt: serverTimestamp(),
        });
      }

      for (const n of INITIAL_NOTICES) {
        batch.set(doc(db, 'notices', n.id), {
          id: n.id,
          title: n.title,
          audience: n.audience,
          dateLabel: n.dateLabel,
          category: n.category,
          body: n.body,
          pinned: Boolean(n.pinned),
          publishedBy: n.publishedBy,
          createdByUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const r of INITIAL_TRANSPORT_ROUTES) {
        batch.set(doc(db, 'buses', r.id), {
          ...r,
          updatedAt: serverTimestamp(),
        });
      }

      for (const h of INITIAL_HOLIDAYS) {
        batch.set(doc(db, 'holidays', h.id), {
          ...h,
          declaredBy: h.declaredBy || displayName,
          declaredByUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const g of INITIAL_GALLERY_MEDIA) {
        batch.set(doc(db, 'galleryMedia', g.id), {
          ...g,
          uploadedByUid: uid,
          uploadedByRole: role,
          createdAt: serverTimestamp(),
        });
      }

      for (const notif of INITIAL_NOTIFICATIONS) {
        batch.set(doc(db, 'notifications', notif.id), {
          id: notif.id,
          title: notif.title,
          message: notif.message,
          type: notif.type,
          audienceScope: notif.audienceScope,
          busRouteId: notif.busRouteId,
          createdBy: notif.createdBy,
          createdByUid: uid,
          createdAt: serverTimestamp(),
        });
      }

      for (const hw of INITIAL_HOMEWORK) {
        batch.set(doc(db, 'homework', hw.id), {
          ...hw,
          createdAt: serverTimestamp(),
        });
      }

      batch.set(doc(db, 'meta', 'seedStatus'), {
        seeded: true,
        seededBy: uid,
        seededAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'meta/seedStatus');
      }
    },
    []
  );

  // Sync Firebase Auth & Bootstrap User Profile
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setUserProfile(null);
        setAllUsers([]);
        setStudents([]);
        setTeachers([]);
        setFeeRecords([]);
        setExamSchedule([]);
        setExamScores([]);
        setNotices([]);
        setTransportRoutes([]);
        setHolidays([]);
        setGalleryMedia([]);
        setNotifications([]);
        setHomework([]);
        setAuthReady(true);
        setLoadingData(false);
        return;
      }

      setLoadingData(true);
      try {
        const isBootAdmin =
          user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() && user.emailVerified;

        if (isBootAdmin) {
          const adminRef = doc(db, 'admins', user.uid);
          const adminSnap = await getDoc(adminRef);
          if (!adminSnap.exists()) {
            await setDoc(adminRef, {
              uid: user.uid,
              email: user.email,
              grantedBy: 'bootstrap',
              createdAt: serverTimestamp(),
            });
          }
        }

        const userRef = doc(db, 'users', user.uid);
        let userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          if (isBootAdmin) {
            const profileData: UserProfile = {
              uid: user.uid,
              displayName: user.displayName || 'Principal Admin',
              role: 'admin',
              linkedStudentId: '',
              linkedTeacherId: '',
              authorizedStudentIds: [],
              active: true,
            };
            await setDoc(userRef, {
              ...profileData,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
              uid: user.uid,
              email: user.email || '',
              phone: user.phoneNumber || '',
              updatedAt: serverTimestamp(),
            });
            userSnap = await getDoc(userRef);
          } else if (user.emailVerified) {
            // Default verified Google users start as parent pending child linking or admin promotion
            const profileData: UserProfile = {
              uid: user.uid,
              displayName: user.displayName || user.email?.split('@')[0] || 'Parent Account',
              role: 'parent',
              linkedStudentId: '',
              linkedTeacherId: '',
              authorizedStudentIds: [],
              active: true,
            };
            await setDoc(userRef, {
              ...profileData,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
              uid: user.uid,
              email: user.email || '',
              phone: user.phoneNumber || '',
              updatedAt: serverTimestamp(),
            });
            userSnap = await getDoc(userRef);
          } else {
            showToast(
              'error',
              'Student profile record was not found. Please ask your school administrator to provision your Student ID.'
            );
            await firebaseSignOut(auth);
            setAuthReady(true);
            setLoadingData(false);
            return;
          }
        }

        const loadedProfile = userSnap.data() as UserProfile;
        setUserProfile({
          ...loadedProfile,
          email: user.email || '',
        });

        // Guarded one-time seed on first Admin/Principal sign-in
        if (loadedProfile.role === 'admin' || loadedProfile.role === 'principal') {
          const seedRef = doc(db, 'meta', 'seedStatus');
          const seedSnap = await getDoc(seedRef);
          if (!seedSnap.exists()) {
            await seedDemoCollections(
              user.uid,
              loadedProfile.role,
              loadedProfile.displayName
            );
            showToast('success', 'Initial school database records initialized.');
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        showToast('error', error instanceof Error ? error.message : 'Authentication setup failed.');
      } finally {
        setAuthReady(true);
        setLoadingData(false);
      }
    });

    return () => unsub();
  }, [seedDemoCollections, showToast]);

  // Role-Scoped Real-time Firestore Subscriptions
  useEffect(() => {
    if (!authReady || !firebaseUser || !userProfile) return;

    const unsubscribers: Array<() => void> = [];
    const role = userProfile.role;
    const isStaffRole = role === 'admin' || role === 'principal' || role === 'teacher';
    const isAdminOrPrincipal = role === 'admin' || role === 'principal';

    // Listen to own profile updates live
    unsubscribers.push(
      onSnapshot(
        doc(db, 'users', firebaseUser.uid),
        (snap) => {
          if (snap.exists()) {
            setUserProfile({
              ...(snap.data() as UserProfile),
              email: firebaseUser.email || '',
            });
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`)
      )
    );

    // 1. Students
    if (isStaffRole) {
      unsubscribers.push(
        onSnapshot(
          query(collection(db, 'students'), limit(120)),
          (snap) => setStudents(snap.docs.map((d) => d.data() as Student)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'students')
        )
      );
    } else if (role === 'parent') {
      const childIds = (userProfile.authorizedStudentIds || []).slice(0, 10);
      if (childIds.length > 0) {
        unsubscribers.push(
          onSnapshot(
            query(collection(db, 'students'), where('id', 'in', childIds), limit(10)),
            (snap) => setStudents(snap.docs.map((d) => d.data() as Student)),
            (err) => handleFirestoreError(err, OperationType.LIST, 'students')
          )
        );
      } else {
        setStudents([]);
      }
    } else if (role === 'student' && userProfile.linkedStudentId) {
      unsubscribers.push(
        onSnapshot(
          query(
            collection(db, 'students'),
            where('id', '==', userProfile.linkedStudentId),
            limit(1)
          ),
          (snap) => setStudents(snap.docs.map((d) => d.data() as Student)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'students')
        )
      );
    } else {
      setStudents([]);
    }

    // 2. Teachers (Staff only)
    if (isStaffRole) {
      unsubscribers.push(
        onSnapshot(
          query(collection(db, 'teachers'), limit(100)),
          (snap) => setTeachers(snap.docs.map((d) => d.data() as Teacher)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'teachers')
        )
      );
    } else {
      setTeachers([]);
    }

    // 3. Fee Records (Admin/Principal full, Parent/Student scoped)
    if (isAdminOrPrincipal) {
      unsubscribers.push(
        onSnapshot(
          query(collection(db, 'feeRecords'), limit(120)),
          (snap) => setFeeRecords(snap.docs.map((d) => d.data() as FeeRecord)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'feeRecords')
        )
      );
    } else if (role === 'parent') {
      const childIds = (userProfile.authorizedStudentIds || []).slice(0, 10);
      if (childIds.length > 0) {
        unsubscribers.push(
          onSnapshot(
            query(collection(db, 'feeRecords'), where('studentId', 'in', childIds), limit(30)),
            (snap) => setFeeRecords(snap.docs.map((d) => d.data() as FeeRecord)),
            (err) => handleFirestoreError(err, OperationType.LIST, 'feeRecords')
          )
        );
      } else {
        setFeeRecords([]);
      }
    } else if (role === 'student' && userProfile.linkedStudentId) {
      unsubscribers.push(
        onSnapshot(
          query(
            collection(db, 'feeRecords'),
            where('studentId', '==', userProfile.linkedStudentId),
            limit(20)
          ),
          (snap) => setFeeRecords(snap.docs.map((d) => d.data() as FeeRecord)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'feeRecords')
        )
      );
    } else {
      setFeeRecords([]);
    }

    // 4. Exam Schedule (All signed-in roles)
    unsubscribers.push(
      onSnapshot(
        query(collection(db, 'examSchedule'), limit(100)),
        (snap) => setExamSchedule(snap.docs.map((d) => d.data() as ExamScheduleItem)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'examSchedule')
      )
    );

    // 5. Exam Scores (Staff full, Parent/Student scoped)
    if (isStaffRole) {
      unsubscribers.push(
        onSnapshot(
          query(collection(db, 'examScores'), limit(120)),
          (snap) => setExamScores(snap.docs.map((d) => d.data() as StudentExamScore)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'examScores')
        )
      );
    } else if (role === 'parent') {
      const childIds = (userProfile.authorizedStudentIds || []).slice(0, 10);
      if (childIds.length > 0) {
        unsubscribers.push(
          onSnapshot(
            query(collection(db, 'examScores'), where('studentId', 'in', childIds), limit(30)),
            (snap) => setExamScores(snap.docs.map((d) => d.data() as StudentExamScore)),
            (err) => handleFirestoreError(err, OperationType.LIST, 'examScores')
          )
        );
      } else {
        setExamScores([]);
      }
    } else if (role === 'student' && userProfile.linkedStudentId) {
      unsubscribers.push(
        onSnapshot(
          query(
            collection(db, 'examScores'),
            where('studentId', '==', userProfile.linkedStudentId),
            limit(20)
          ),
          (snap) => setExamScores(snap.docs.map((d) => d.data() as StudentExamScore)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'examScores')
        )
      );
    } else {
      setExamScores([]);
    }

    // 6. Notices, Buses, Holidays, Homework
    unsubscribers.push(
      onSnapshot(
        query(collection(db, 'notices'), limit(100)),
        (snap) => setNotices(snap.docs.map((d) => d.data() as NoticeItem)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'notices')
      ),
      onSnapshot(
        query(collection(db, 'buses'), limit(50)),
        (snap) => setTransportRoutes(snap.docs.map((d) => d.data() as TransportRoute)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'buses')
      ),
      onSnapshot(
        query(collection(db, 'holidays'), limit(100)),
        (snap) => setHolidays(snap.docs.map((d) => d.data() as HolidayItem)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'holidays')
      ),
      onSnapshot(
        query(collection(db, 'homework'), limit(100)),
        (snap) => setHomework(snap.docs.map((d) => d.data() as HomeworkItem)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'homework')
      )
    );

    // 7. Gallery Media (Role-scoped visibility)
    if (isStaffRole) {
      unsubscribers.push(
        onSnapshot(
          query(collection(db, 'galleryMedia'), limit(100)),
          (snap) => setGalleryMedia(snap.docs.map((d) => d.data() as GalleryMediaItem)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'galleryMedia')
        )
      );
    } else if (role === 'parent') {
      unsubscribers.push(
        onSnapshot(
          query(
            collection(db, 'galleryMedia'),
            where('allowParentView', '==', true),
            limit(100)
          ),
          (snap) => setGalleryMedia(snap.docs.map((d) => d.data() as GalleryMediaItem)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'galleryMedia')
        )
      );
    } else {
      unsubscribers.push(
        onSnapshot(
          query(
            collection(db, 'galleryMedia'),
            where('allowStudentView', '==', true),
            limit(100)
          ),
          (snap) => setGalleryMedia(snap.docs.map((d) => d.data() as GalleryMediaItem)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'galleryMedia')
        )
      );
    }

    // 8. Notifications (Role-scoped)
    if (isAdminOrPrincipal) {
      unsubscribers.push(
        onSnapshot(
          query(collection(db, 'notifications'), limit(60)),
          (snap) => setNotifications(snap.docs.map((d) => d.data() as SchoolNotification)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
        )
      );
    } else if (role === 'teacher') {
      unsubscribers.push(
        onSnapshot(
          query(
            collection(db, 'notifications'),
            where('audienceScope', 'in', ['all', 'teachers']),
            limit(60)
          ),
          (snap) => setNotifications(snap.docs.map((d) => d.data() as SchoolNotification)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
        )
      );
    } else if (role === 'parent') {
      unsubscribers.push(
        onSnapshot(
          query(
            collection(db, 'notifications'),
            where('audienceScope', 'in', ['all', 'parents', 'bus_route']),
            limit(60)
          ),
          (snap) => setNotifications(snap.docs.map((d) => d.data() as SchoolNotification)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
        )
      );
    } else {
      unsubscribers.push(
        onSnapshot(
          query(
            collection(db, 'notifications'),
            where('audienceScope', 'in', ['all', 'students', 'bus_route']),
            limit(60)
          ),
          (snap) => setNotifications(snap.docs.map((d) => d.data() as SchoolNotification)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
        )
      );
    }

    // 9. All User Profiles (Admin/Principal role manager)
    if (isAdminOrPrincipal) {
      unsubscribers.push(
        onSnapshot(
          query(collection(db, 'users'), limit(100)),
          (snap) => setAllUsers(snap.docs.map((d) => d.data() as UserProfile)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'users')
        )
      );
    } else {
      setAllUsers([]);
    }

    return () => {
      for (const u of unsubscribers) u();
    };
  }, [
    authReady,
    firebaseUser,
    userProfile?.uid,
    userProfile?.role,
    userProfile?.linkedStudentId,
    JSON.stringify(userProfile?.authorizedStudentIds || []),
  ]);

  // Keep activeModule permitted when role changes
  const canAccessModule = useCallback(
    (moduleId: ModuleId) => {
      if (!userProfile) return false;
      return getPermittedModulesForRole(userProfile.role).includes(moduleId);
    },
    [userProfile]
  );

  useEffect(() => {
    if (userProfile && !canAccessModule(activeModule)) {
      setActiveModule('dashboard');
    }
  }, [userProfile, activeModule, canAccessModule]);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('success', 'Signed in with Google.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Google sign-in failed.');
      throw err;
    }
  };

  const signInWithStudentId = async (studentCode: string, password: string) => {
    const email = studentCodeToAuthEmail(studentCode);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      showToast('success', `Signed in as ${studentCode.toUpperCase()}.`);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        showToast(
          'error',
          'Email/Password sign-in is disabled in Firebase Console. Enable Authentication > Sign-in method > Email/Password to use Student ID login.'
        );
      } else {
        showToast('error', 'Invalid Student ID or password.');
      }
      throw err;
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    showToast('info', 'Signed out of Vidya Prime.');
  };

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Not signed in.');
    return auth.currentUser.getIdToken();
  }, []);

  // Live metrics strictly calculated from actual Firestore records so Dashboard matches every module
  const metrics = useMemo<SchoolMetrics>(() => {
    const role = userProfile?.role ?? 'admin';
    const totalStudents = students.length;

    const paidRosterAmount = feeRecords
      .filter((f) => f.status === 'Paid')
      .reduce((sum, f) => sum + f.amount, 0);
    const pendingRoster = feeRecords.filter((f) => f.status !== 'Paid');
    const pendingRosterAmount = pendingRoster.reduce((sum, f) => sum + f.amount, 0);
    const totalTarget = paidRosterAmount + pendingRosterAmount;
    const collectionPercent =
      totalTarget > 0 ? Math.round((paidRosterAmount / totalTarget) * 100) : 0;

    const presentTodayCount = students.filter(
      (s) => s.todayAttendance === 'Present' || s.todayAttendance === 'Late'
    ).length;

    const presentTodayPercent =
      totalStudents > 0 ? ((presentTodayCount / totalStudents) * 100).toFixed(1) : '0.0';

    if (role === 'parent' || role === 'student') {
      const avgAtt =
        students.length > 0
          ? (
              students.reduce((s, st) => s + st.attendanceRate, 0) / students.length
            ).toFixed(1)
          : '0.0';
      return {
        totalStudents,
        newAdmissions: 0,
        presentTodayCount,
        presentTodayPercent: avgAtt,
        feesCollectedTotal: paidRosterAmount,
        feesCollectedLabel: formatRupees(paidRosterAmount),
        pendingFeesTotal: pendingRosterAmount,
        pendingFeesLabel: formatRupees(pendingRosterAmount),
        pendingStudentsCount: pendingRoster.length,
        collectionPercent: totalTarget > 0 ? collectionPercent : 0,
      };
    }

    const ist = getISTSnapshot();
    const currentMonthPrefix = ist.isoDate.slice(0, 7);
    const newAdmissions = students.filter(
      (s) => s.admissionDate && s.admissionDate.startsWith(currentMonthPrefix)
    ).length;

    return {
      totalStudents,
      newAdmissions,
      presentTodayCount,
      presentTodayPercent,
      feesCollectedTotal: paidRosterAmount,
      feesCollectedLabel: formatRupees(paidRosterAmount),
      pendingFeesTotal: pendingRosterAmount,
      pendingFeesLabel: formatRupees(pendingRosterAmount),
      pendingStudentsCount: pendingRoster.length,
      collectionPercent,
    };
  }, [students, feeRecords, userProfile?.role]);

  // --- CRUD Mutations (Connected to Firestore) ---

  const addStudent = async (input: NewStudentInput) => {
    const id = `stu-${Date.now()}`;
    const studentCode =
      input.studentCode?.trim().toUpperCase() || `VP-STU-${Math.floor(200 + Math.random() * 799)}`;
    const ist = getISTSnapshot();
    const studentPayload = {
      id,
      studentCode,
      rollNo: Number(input.rollNo),
      name: input.name.trim(),
      className: input.className,
      gender: input.gender,
      guardianName: input.guardianName.trim(),
      guardianPhone: input.guardianPhone.trim(),
      busRouteId: input.busRouteId || null,
      attendanceRate: 100.0,
      todayAttendance: 'Present' as AttendanceStatus,
      admissionDate: ist.isoDate,
      hasAccount: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const feeId = `fee-${Date.now()}`;
    const feePayload = {
      id: feeId,
      studentId: id,
      studentName: studentPayload.name,
      rollNo: studentPayload.rollNo,
      className: studentPayload.className,
      term: `${ist.termLabel} · ${ist.monthName.slice(0, 3)} ${ist.year}`,
      amount: 12500,
      dueDate: addDaysToIsoDate(ist.isoDate, 10),
      paidDate: '',
      receiptNo: '',
      status: 'Pending' as const,
      paymentMethod: '' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'students', id), studentPayload);
      batch.set(doc(db, 'feeRecords', feeId), feePayload);
      await batch.commit();
      showToast('success', `Admitted ${studentPayload.name} (${studentCode}).`);
    } catch (err) {
      showToast('error', 'Failed to save student admission.');
      handleFirestoreError(err, OperationType.CREATE, `students/${id}`);
    }
  };

  const assignStudentBus = async (studentId: string, busRouteId: string | null) => {
    try {
      const targetStudent = students.find((s) => s.id === studentId);
      const prevRouteId = targetStudent?.busRouteId || null;
      const batch = writeBatch(db);
      batch.update(doc(db, 'students', studentId), {
        busRouteId: busRouteId || null,
        updatedAt: serverTimestamp(),
      });
      if (userProfile?.role === 'admin' || userProfile?.role === 'principal') {
        if (prevRouteId && prevRouteId !== busRouteId) {
          const prevRoute = transportRoutes.find((r) => r.id === prevRouteId);
          if (prevRoute) {
            batch.update(doc(db, 'buses', prevRouteId), {
              assignedStudents: Math.max(0, prevRoute.assignedStudents - 1),
              updatedAt: serverTimestamp(),
            });
          }
        }
        if (busRouteId && busRouteId !== prevRouteId) {
          const nextRoute = transportRoutes.find((r) => r.id === busRouteId);
          if (nextRoute) {
            batch.update(doc(db, 'buses', busRouteId), {
              assignedStudents: nextRoute.assignedStudents + 1,
              updatedAt: serverTimestamp(),
            });
          }
        }
      }
      await batch.commit();
      showToast('success', busRouteId ? 'Student assigned to bus route.' : 'Bus assignment removed.');
    } catch (err) {
      showToast('error', 'Failed to update bus assignment.');
      handleFirestoreError(err, OperationType.UPDATE, `students/${studentId}`);
    }
  };

  const provisionStudentLogin = async (student: Student, password: string) => {
    try {
      const { uid, authEmail } = await createStudentAuthCredential(
        student.studentCode,
        password,
        student.name
      );
      const batch = writeBatch(db);
      batch.set(doc(db, 'users', uid), {
        uid,
        displayName: student.name,
        role: 'student',
        linkedStudentId: student.id,
        linkedTeacherId: '',
        authorizedStudentIds: [student.id],
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'users', uid, 'private', 'info'), {
        uid,
        email: authEmail,
        phone: student.guardianPhone,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'students', student.id), {
        hasAccount: true,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast(
        'success',
        `Student ID login created for ${student.name} (ID: ${student.studentCode}).`
      );
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        showToast(
          'error',
          'Enable Authentication > Sign-in method > Email/Password in Firebase Console to provision Student ID passwords.'
        );
      } else if (code === 'auth/email-already-in-use') {
        showToast('error', `Student ID ${student.studentCode} already has a login account.`);
      } else {
        showToast('error', err instanceof Error ? err.message : 'Failed to create Student ID login.');
      }
      throw err;
    }
  };

  const updateStudentAttendance = async (studentId: string, status: AttendanceStatus) => {
    try {
      await updateDoc(doc(db, 'students', studentId), {
        todayAttendance: status,
        updatedAt: serverTimestamp(),
      });
      showToast('success', `Marked ${status}.`);
    } catch (err) {
      showToast('error', 'Permission denied or error updating attendance.');
      handleFirestoreError(err, OperationType.UPDATE, `students/${studentId}`);
    }
  };

  const markClassAllPresent = async (className: string) => {
    const classStudents = students.filter((s) => s.className === className);
    if (classStudents.length === 0) return;
    try {
      const batch = writeBatch(db);
      for (const s of classStudents) {
        batch.update(doc(db, 'students', s.id), {
          todayAttendance: 'Present',
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      showToast('success', `Marked all ${classStudents.length} students in ${className} Present.`);
    } catch (err) {
      showToast('error', 'Failed to mark class attendance.');
      handleFirestoreError(err, OperationType.UPDATE, 'students');
    }
  };

  const recordFeePayment = async (
    feeId: string,
    method: 'UPI' | 'Card' | 'NetBanking' | 'Cash'
  ) => {
    const ist = getISTSnapshot();
    const receiptNo = `VP-${ist.year}-${Math.floor(4900 + Math.random() * 999)}`;
    const paidDate = ist.isoDate;
    try {
      await updateDoc(doc(db, 'feeRecords', feeId), {
        status: 'Paid',
        paidDate,
        receiptNo,
        paymentMethod: method,
        updatedAt: serverTimestamp(),
      });
      showToast('success', `Fee payment recorded (Receipt ${receiptNo}).`);
    } catch (err) {
      showToast('error', 'Only Admin or Principal can record fee payments.');
      handleFirestoreError(err, OperationType.UPDATE, `feeRecords/${feeId}`);
    }
  };

  const updateExamScore = async (
    scoreId: string,
    subject: 'mathematics' | 'science' | 'english' | 'socialStudies',
    value: number
  ) => {
    const clamped = Math.max(0, Math.min(50, Math.round(Number(value) || 0)));
    try {
      await updateDoc(doc(db, 'examScores', scoreId), {
        [subject]: clamped,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      showToast('error', 'Failed to update marks.');
      handleFirestoreError(err, OperationType.UPDATE, `examScores/${scoreId}`);
    }
  };

  const addExamSchedule = async (input: NewExamInput) => {
    const id = `ex-${Date.now()}`;
    try {
      await setDoc(doc(db, 'examSchedule', id), {
        id,
        ...input,
        maxMarks: Number(input.maxMarks) || 50,
        createdAt: serverTimestamp(),
      });
      showToast('success', `Added ${input.subject} to exam timetable.`);
    } catch (err) {
      showToast('error', 'Failed to add exam schedule.');
      handleFirestoreError(err, OperationType.CREATE, `examSchedule/${id}`);
    }
  };

  const addHomework = async (input: NewHomeworkInput) => {
    const id = `hw-${Date.now()}`;
    try {
      await setDoc(doc(db, 'homework', id), {
        id,
        className: input.className,
        subject: input.subject.trim(),
        title: input.title.trim(),
        description: input.description.trim(),
        dueDate: input.dueDate,
        assignedBy: userProfile?.displayName || 'Faculty',
        createdAt: serverTimestamp(),
      });
      showToast('success', `Homework posted for ${input.className}.`);
    } catch (err) {
      showToast('error', 'Failed to post homework.');
      handleFirestoreError(err, OperationType.CREATE, `homework/${id}`);
    }
  };

  const publishNotice = async (input: NewNoticeInput) => {
    if (!firebaseUser) return;
    const id = `not-${Date.now()}`;
    try {
      await setDoc(doc(db, 'notices', id), {
        id,
        title: input.title.trim(),
        audience: input.audience.trim(),
        dateLabel: getISTSnapshot().shortDateLabel,
        category: input.category,
        body: input.body.trim(),
        pinned: Boolean(input.pinned),
        publishedBy: userProfile?.displayName || 'Principal Office',
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('success', 'School circular published.');
    } catch (err) {
      showToast('error', 'Failed to publish notice.');
      handleFirestoreError(err, OperationType.CREATE, `notices/${id}`);
    }
  };

  const togglePinNotice = async (noticeId: string) => {
    const found = notices.find((n) => n.id === noticeId);
    if (!found) return;
    try {
      await updateDoc(doc(db, 'notices', noticeId), {
        pinned: !found.pinned,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      showToast('error', 'Failed to update notice pin.');
      handleFirestoreError(err, OperationType.UPDATE, `notices/${noticeId}`);
    }
  };

  const deleteNotice = async (noticeId: string) => {
    try {
      await deleteDoc(doc(db, 'notices', noticeId));
      showToast('info', 'Notice removed.');
    } catch (err) {
      showToast('error', 'Only Admin or Principal can delete notices.');
      handleFirestoreError(err, OperationType.DELETE, `notices/${noticeId}`);
    }
  };

  const addTeacher = async (input: NewTeacherInput) => {
    const id = `tch-${Date.now()}`;
    try {
      await setDoc(doc(db, 'teachers', id), {
        id,
        employeeCode: `VP-FAC-${Math.floor(130 + Math.random() * 80)}`,
        name: input.name.trim(),
        subject: input.subject.trim(),
        department: input.department,
        classTeacherOf: input.classTeacherOf || null,
        qualification: input.qualification.trim(),
        experienceYears: Number(input.experienceYears) || 5,
        phone: input.phone.trim(),
        email: input.email.trim(),
        classesPerWeek: 20,
        status: 'On Campus' as TeacherStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('success', `Added ${input.name} to faculty directory.`);
    } catch (err) {
      showToast('error', 'Failed to add teacher.');
      handleFirestoreError(err, OperationType.CREATE, `teachers/${id}`);
    }
  };

  const updateTeacherStatus = async (teacherId: string, status: TeacherStatus) => {
    try {
      await updateDoc(doc(db, 'teachers', teacherId), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast('success', `Faculty status set to ${status}.`);
    } catch (err) {
      showToast('error', 'Failed to update teacher status.');
      handleFirestoreError(err, OperationType.UPDATE, `teachers/${teacherId}`);
    }
  };

  const addBusRoute = async (input: NewBusRouteInput) => {
    const id = `route-${Date.now()}`;
    try {
      await setDoc(doc(db, 'buses', id), {
        id,
        code: input.code.trim().toUpperCase(),
        name: input.name.trim(),
        busNumber: input.busNumber.trim().toUpperCase(),
        driverName: input.driverName.trim(),
        driverPhone: input.driverPhone.trim(),
        conductorName: input.conductorName.trim(),
        conductorPhone: input.conductorPhone.trim(),
        capacity: Number(input.capacity) || 40,
        assignedStudents: 0,
        status: 'Scheduled' as RouteStatus,
        departureTime: input.departureTime.trim(),
        etaSchool: input.etaSchool.trim(),
        currentLat: Number(input.currentLat),
        currentLng: Number(input.currentLng),
        delayMinutes: 0,
        delayNote: '',
        stops: input.stops,
        updatedAt: serverTimestamp(),
      });
      showToast('success', `Added bus route ${input.code} (${input.busNumber}).`);
    } catch (err) {
      showToast('error', 'Failed to add bus route.');
      handleFirestoreError(err, OperationType.CREATE, `buses/${id}`);
    }
  };

  const updateBusRouteDetails = async (routeId: string, patch: Partial<TransportRoute>) => {
    try {
      await updateDoc(doc(db, 'buses', routeId), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
      showToast('success', 'Bus route updated.');
    } catch (err) {
      showToast('error', 'Failed to update bus details.');
      handleFirestoreError(err, OperationType.UPDATE, `buses/${routeId}`);
    }
  };

  const updateRouteStatus = async (routeId: string, status: RouteStatus) => {
    try {
      await updateDoc(doc(db, 'buses', routeId), {
        status,
        delayMinutes: status === 'Delayed' ? 10 : 0,
        updatedAt: serverTimestamp(),
      });
      showToast('success', `Bus status updated to ${status}.`);
    } catch (err) {
      showToast('error', 'Only Admin or Principal can update bus status.');
      handleFirestoreError(err, OperationType.UPDATE, `buses/${routeId}`);
    }
  };

  const updateBusLiveLocation = async (
    routeId: string,
    lat: number,
    lng: number,
    delayMinutes?: number,
    delayNote?: string
  ) => {
    const patch: Record<string, unknown> = {
      currentLat: Number(lat.toFixed(5)),
      currentLng: Number(lng.toFixed(5)),
      updatedAt: serverTimestamp(),
    };
    if (typeof delayMinutes === 'number') {
      patch.delayMinutes = Math.max(0, Math.round(delayMinutes));
      patch.status = delayMinutes > 0 ? 'Delayed' : 'On Route';
    }
    if (typeof delayNote === 'string') {
      patch.delayNote = delayNote.slice(0, 300);
    }
    try {
      await updateDoc(doc(db, 'buses', routeId), patch);
      showToast('success', 'Live bus GPS coordinates updated on map.');
    } catch (err) {
      showToast('error', 'Failed to update live bus location.');
      handleFirestoreError(err, OperationType.UPDATE, `buses/${routeId}`);
    }
  };

  const sendBusNotification = async (
    route: TransportRoute,
    type: 'bus_arrival' | 'bus_delay',
    customMessage: string
  ) => {
    if (!firebaseUser) return;
    const id = `notif-${Date.now()}`;
    const title =
      type === 'bus_delay'
        ? `${route.code} (${route.busNumber}) Delay Alert`
        : `${route.code} (${route.busNumber}) Arrival Update`;
    try {
      await setDoc(doc(db, 'notifications', id), {
        id,
        title,
        message: customMessage.trim(),
        type: type as NotificationType,
        audienceScope: 'bus_route' as NotificationAudienceScope,
        busRouteId: route.id,
        createdBy: userProfile?.displayName || 'Transport Desk',
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
      showToast('success', `Notification sent to parents on ${route.code}.`);
    } catch (err) {
      showToast('error', 'Failed to send bus notification.');
      handleFirestoreError(err, OperationType.CREATE, `notifications/${id}`);
    }
  };

  const declareHoliday = async (input: NewHolidayInput) => {
    if (!firebaseUser) return;
    const id = `hol-${Date.now()}`;
    const batch = writeBatch(db);
    batch.set(doc(db, 'holidays', id), {
      id,
      title: input.title.trim(),
      date: input.date,
      endDate: input.endDate || input.date,
      reason: input.reason.trim(),
      description: input.description.trim(),
      isEmergency: Boolean(input.isEmergency),
      targetAudience: input.targetAudience.trim() || 'All Students, Parents & Teachers',
      declaredBy: userProfile?.displayName || 'Principal Office',
      declaredByUid: firebaseUser.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (input.sendNotification) {
      const notifId = `notif-${Date.now()}`;
      batch.set(doc(db, 'notifications', notifId), {
        id: notifId,
        title: input.isEmergency
          ? `EMERGENCY CLOSURE: ${input.title.trim()}`
          : `School Holiday: ${input.title.trim()} (${input.date})`,
        message: `${input.reason.trim()} — ${input.description.trim()}`.slice(0, 990),
        type: input.isEmergency ? 'emergency' : 'holiday',
        audienceScope: 'all',
        busRouteId: '',
        createdBy: userProfile?.displayName || 'Principal Office',
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
      showToast(
        'success',
        input.isEmergency
          ? 'Emergency school closure announced to all students, parents, and teachers.'
          : 'School holiday declared and added to calendar.'
      );
    } catch (err) {
      showToast('error', 'Only Admin or Principal can declare holidays.');
      handleFirestoreError(err, OperationType.CREATE, `holidays/${id}`);
    }
  };

  const deleteHoliday = async (holidayId: string) => {
    try {
      await deleteDoc(doc(db, 'holidays', holidayId));
      showToast('info', 'Holiday entry removed.');
    } catch (err) {
      showToast('error', 'Only Admin or Principal can remove holidays.');
      handleFirestoreError(err, OperationType.DELETE, `holidays/${holidayId}`);
    }
  };

  const addGalleryMedia = async (input: NewGalleryMediaInput) => {
    if (!firebaseUser || !userProfile) return;
    const role = userProfile.role;
    if (role !== 'admin' && role !== 'principal' && role !== 'teacher') {
      showToast('error', 'Only Admin, Principal, and Teachers can upload gallery media.');
      return;
    }
    const id = `gal-${Date.now()}`;
    try {
      await setDoc(doc(db, 'galleryMedia', id), {
        id,
        title: input.title.trim(),
        eventName: input.eventName.trim(),
        eventCategory: input.eventCategory,
        className: input.className.trim() || 'All Classes',
        eventDate: input.eventDate,
        mediaType: input.mediaType,
        mediaUrl: input.mediaUrl,
        caption: input.caption.trim(),
        aiDescription: input.aiDescription.trim(),
        isAiGenerated: Boolean(input.isAiGenerated),
        allowParentView: Boolean(input.allowParentView),
        allowStudentView: Boolean(input.allowStudentView),
        allowParentDownload: Boolean(input.allowParentDownload),
        allowStudentDownload: Boolean(input.allowStudentDownload),
        uploadedBy: userProfile.displayName,
        uploadedByUid: firebaseUser.uid,
        uploadedByRole: role,
        createdAt: serverTimestamp(),
      });
      showToast('success', `${input.mediaType === 'video' ? 'Video' : 'Photo'} published to gallery.`);
    } catch (err) {
      showToast('error', 'Failed to publish media to gallery.');
      handleFirestoreError(err, OperationType.CREATE, `galleryMedia/${id}`);
    }
  };

  const updateGalleryPermissions = async (
    mediaId: string,
    perms: Pick<
      GalleryMediaItem,
      'allowParentView' | 'allowStudentView' | 'allowParentDownload' | 'allowStudentDownload'
    >
  ) => {
    try {
      await updateDoc(doc(db, 'galleryMedia', mediaId), perms);
      showToast('success', 'Gallery visibility & download permissions updated.');
    } catch (err) {
      showToast('error', 'Failed to update media permissions.');
      handleFirestoreError(err, OperationType.UPDATE, `galleryMedia/${mediaId}`);
    }
  };

  const deleteGalleryMedia = async (mediaId: string) => {
    try {
      await deleteDoc(doc(db, 'galleryMedia', mediaId));
      showToast('info', 'Gallery media deleted.');
    } catch (err) {
      showToast('error', 'Permission denied deleting this media.');
      handleFirestoreError(err, OperationType.DELETE, `galleryMedia/${mediaId}`);
    }
  };

  const updateUserRoleAndAccess = async (
    targetUid: string,
    updates: {
      role: UserRole;
      authorizedStudentIds: string[];
      linkedStudentId: string;
      linkedTeacherId: string;
      active: boolean;
    }
  ) => {
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        role: updates.role,
        authorizedStudentIds: updates.authorizedStudentIds.slice(0, 10),
        linkedStudentId: updates.linkedStudentId,
        linkedTeacherId: updates.linkedTeacherId,
        active: updates.active,
        updatedAt: serverTimestamp(),
      });
      showToast('success', `Updated role & child access permissions.`);
    } catch (err) {
      showToast('error', 'Failed to update user role/permissions.');
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
    }
  };

  const resetDemoData = async () => {
    if (!firebaseUser || !userProfile) return;
    if (userProfile.role !== 'admin' && userProfile.role !== 'principal') {
      showToast('error', 'Only Admin or Principal can reset school database records.');
      return;
    }
    setLoadingData(true);
    try {
      const collections = [
        'students',
        'teachers',
        'feeRecords',
        'examSchedule',
        'examScores',
        'notices',
        'buses',
        'holidays',
        'galleryMedia',
        'notifications',
        'homework',
      ];
      for (const colName of collections) {
        const snap = await getDocs(collection(db, colName));
        if (!snap.empty) {
          const delBatch = writeBatch(db);
          for (const d of snap.docs) {
            delBatch.delete(d.ref);
          }
          await delBatch.commit();
        }
      }
      await seedDemoCollections(firebaseUser.uid, userProfile.role, userProfile.displayName);
      showToast('success', 'School database restored to initial sample records.');
    } catch (err) {
      showToast('error', 'Failed to reset school database.');
      handleFirestoreError(err, OperationType.WRITE, 'resetDemoData');
    } finally {
      setLoadingData(false);
    }
  };

  return (
    <SchoolContext.Provider
      value={{
        authReady,
        loadingData,
        firebaseUser,
        userProfile,
        allUsers,
        toast,
        showToast,
        clearToast,
        signInWithGoogle,
        signInWithStudentId,
        signOut,
        getIdToken,
        canAccessModule,
        activeModule,
        setActiveModule,
        pendingOpenNoticeCompose,
        openNoticeComposer,
        consumeOpenNoticeCompose,
        theme,
        toggleTheme,
        students,
        teachers,
        feeRecords,
        examSchedule,
        examScores,
        notices,
        transportRoutes,
        holidays,
        galleryMedia,
        notifications,
        homework,
        metrics,
        addStudent,
        assignStudentBus,
        provisionStudentLogin,
        addTeacher,
        updateTeacherStatus,
        updateStudentAttendance,
        markClassAllPresent,
        recordFeePayment,
        updateExamScore,
        addExamSchedule,
        addHomework,
        publishNotice,
        togglePinNotice,
        deleteNotice,
        addBusRoute,
        updateBusRouteDetails,
        updateRouteStatus,
        updateBusLiveLocation,
        sendBusNotification,
        declareHoliday,
        deleteHoliday,
        addGalleryMedia,
        updateGalleryPermissions,
        deleteGalleryMedia,
        updateUserRoleAndAccess,
        resetDemoData,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used inside SchoolProvider');
  return ctx;
}
