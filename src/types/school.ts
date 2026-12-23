export type UserRole = 'admin' | 'principal' | 'teacher' | 'parent' | 'student';

export type ModuleId =
  | 'dashboard'
  | 'students'
  | 'teachers'
  | 'attendance'
  | 'fees'
  | 'exams'
  | 'notices'
  | 'transport'
  | 'holidays'
  | 'gallery'
  | 'assistant'
  | 'website';

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export type FeeStatus = 'Paid' | 'Pending' | 'Overdue';

export type NoticeCategory = 'Event' | 'Exam' | 'Fees' | 'Holiday' | 'General';

export type RouteStatus = 'On Route' | 'At School' | 'Scheduled' | 'Delayed';

export type TeacherStatus = 'On Campus' | 'In Class' | 'On Leave';

export type GalleryCategory =
  | 'Annual Function'
  | 'Sports Day'
  | 'Celebration'
  | 'Classroom Activity'
  | 'General';

export type NotificationType =
  | 'bus_arrival'
  | 'bus_delay'
  | 'holiday'
  | 'emergency'
  | 'notice'
  | 'gallery';

export type NotificationAudienceScope = 'all' | 'teachers' | 'parents' | 'students' | 'bus_route';

export interface UserProfile {
  uid: string;
  displayName: string;
  role: UserRole;
  linkedStudentId: string;
  linkedTeacherId: string;
  authorizedStudentIds: string[];
  active: boolean;
  email?: string;
  phone?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Student {
  id: string;
  studentCode: string;
  rollNo: number;
  name: string;
  className: string;
  gender: 'Male' | 'Female';
  guardianName: string;
  guardianPhone: string;
  busRouteId: string | null;
  attendanceRate: number;
  todayAttendance: AttendanceStatus;
  admissionDate: string;
  hasAccount: boolean;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: number;
  className: string;
  term: string;
  amount: number;
  dueDate: string;
  paidDate: string;
  receiptNo: string;
  status: FeeStatus;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'Cash' | '';
}

export interface ExamScheduleItem {
  id: string;
  examName: string;
  classGroup: string;
  subject: string;
  date: string;
  timeSlot: string;
  room: string;
  maxMarks: number;
}

export interface StudentExamScore {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: number;
  className: string;
  examName: string;
  mathematics: number;
  science: number;
  english: number;
  socialStudies: number;
}

export interface HomeworkItem {
  id: string;
  className: string;
  subject: string;
  title: string;
  description: string;
  dueDate: string;
  assignedBy: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  audience: string;
  dateLabel: string;
  category: NoticeCategory;
  body: string;
  pinned?: boolean;
  publishedBy: string;
  createdByUid?: string;
}

export interface BusStop {
  name: string;
  pickupTime: string;
  dropTime: string;
  studentsCount: number;
  lat: number;
  lng: number;
}

export interface TransportRoute {
  id: string;
  code: string;
  name: string;
  busNumber: string;
  driverName: string;
  driverPhone: string;
  conductorName: string;
  conductorPhone: string;
  capacity: number;
  assignedStudents: number;
  status: RouteStatus;
  departureTime: string;
  etaSchool: string;
  currentLat: number;
  currentLng: number;
  delayMinutes: number;
  delayNote: string;
  stops: BusStop[];
}

export interface Teacher {
  id: string;
  employeeCode: string;
  name: string;
  subject: string;
  department: 'Science' | 'Mathematics' | 'Languages' | 'Humanities' | 'Computer Science';
  classTeacherOf: string | null;
  qualification: string;
  experienceYears: number;
  phone: string;
  email: string;
  classesPerWeek: number;
  status: TeacherStatus;
}

export interface HolidayItem {
  id: string;
  title: string;
  date: string;
  endDate: string;
  reason: string;
  description: string;
  isEmergency: boolean;
  targetAudience: string;
  declaredBy: string;
  declaredByUid: string;
}

export interface GalleryMediaItem {
  id: string;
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
  uploadedBy: string;
  uploadedByUid: string;
  uploadedByRole: 'admin' | 'principal' | 'teacher';
}

export interface SchoolNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  audienceScope: NotificationAudienceScope;
  busRouteId: string;
  createdBy: string;
  createdByUid: string;
  createdAtLabel?: string;
}

export interface SchoolMetrics {
  totalStudents: number;
  newAdmissions: number;
  presentTodayCount: number;
  presentTodayPercent: string;
  feesCollectedTotal: number;
  feesCollectedLabel: string;
  pendingFeesTotal: number;
  pendingFeesLabel: string;
  pendingStudentsCount: number;
  collectionPercent: number;
}
