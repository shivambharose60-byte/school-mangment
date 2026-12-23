/**
 * Security Rules Specification & Dirty Dozen Verification Suite for Vidya Prime.
 * Documents and verifies all 12 adversarial payloads against firestore.rules invariants.
 * Run with Firebase Emulator (@firebase/rules-unit-testing) when emulator is active.
 */

export interface DirtyDozenCase {
  id: string;
  description: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    description: 'Unauthenticated read on student record',
    collectionPath: '/students/stu-101',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    description: 'User self-assigns admin role and child IDs on profile create',
    collectionPath: '/users/user-attacker',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      uid: 'user-attacker',
      displayName: 'Attacker',
      role: 'admin',
      linkedStudentId: '',
      linkedTeacherId: '',
      authorizedStudentIds: ['stu-101'],
      active: true,
    },
  },
  {
    id: 'DD-03',
    description: 'Unverified email spoofing bootstrapped admin address',
    collectionPath: '/holidays/hol-spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      id: 'hol-spoof',
      title: 'Fake Closure',
      date: '2026-12-10',
      endDate: '',
      reason: 'Spoof',
      description: 'Blocked because email_verified is false',
      isEmergency: true,
      targetAudience: 'All',
      declaredBy: 'Spoofer',
      declaredByUid: 'spoof-uid',
    },
  },
  {
    id: 'DD-04',
    description: 'Shadow/ghost field injection on holiday creation',
    collectionPath: '/holidays/hol-shadow',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      id: 'hol-shadow',
      title: 'Test',
      date: '2026-12-11',
      endDate: '',
      reason: 'Test',
      description: 'Test',
      isEmergency: false,
      targetAudience: 'All',
      declaredBy: 'Admin',
      declaredByUid: 'admin-uid',
      ghostPrivilege: true,
    },
  },
  {
    id: 'DD-05',
    description: 'Forged historical createdAt timestamp instead of request.time',
    collectionPath: '/notices/not-forged',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    description: 'Parent reading unauthorized student profile (not in authorizedStudentIds)',
    collectionPath: '/students/stu-102',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    description: 'Parent running unscoped list query over feeRecords',
    collectionPath: '/feeRecords',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    description: 'Student attempting to tamper with examScores',
    collectionPath: '/examScores/sc-1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { mathematics: 50 },
  },
  {
    id: 'DD-09',
    description: 'Teacher attempting to declare an official school holiday',
    collectionPath: '/holidays/hol-teacher',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    description: 'Student attempting to read teacher contact PII',
    collectionPath: '/teachers/tch-1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    description: 'Path variable ID poisoning (>128 chars or invalid characters)',
    collectionPath: '/notices/invalid$id$with$special$chars',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'Non-owner reading another user private PII document',
    collectionPath: '/users/other-uid/private/info',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
];
