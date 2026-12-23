# Vidya Prime Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Master Gate & Role Integrity**: No unauthenticated read or write is ever allowed. Users cannot self-assign `admin`, `principal`, or `teacher` roles, nor inject arbitrary `authorizedStudentIds` onto their `/users/{userId}` profile. Only a verified Admin (`shivambharose60@gmail.com` or an `/admins/{uid}` grant) can assign staff roles or parent child authorizations.
2. **Verified Email Mandate**: All staff/admin/parent identity checks and standard write operations enforce `request.auth.token.email_verified == true`.
3. **Parent Child-Scoping**: A Parent (`role == 'parent'`) may only read student profiles, fee records, and exam scores where `studentId in userData().authorizedStudentIds`.
4. **Student Self-Scoping**: A Student (`role == 'student'`) may only read their own student profile, their own fee records, and their own exam scores (`studentId == userData().linkedStudentId`).
5. **PII Isolation**: Staff emails/phones in `/teachers` are readable only by Admin, Principal, and Teachers (`isStaff()`). User emails/phones are isolated in `/users/{userId}/private/{docId}` readable only by owner or Admin/Principal.
6. **Privilege Partitioning on Holiday & Bus Control**: Only Admin and Principal (`isAdminOrPrincipal()`) can declare/delete holidays or modify bus routes, drivers, conductors, and student bus assignments. Teachers can mark attendance, edit exam marks, publish notices, and upload gallery media.
7. **Strict Shape, Size & Timestamp Integrity**: Every write passes `isValid[Entity](incoming())` enforcing required keys, allowlisted keys (`hasOnly`), bounded strings/arrays (`stops.size() <= 15`, `authorizedStudentIds.size() <= 10`), numeric ranges, path ID regex `^[a-zA-Z0-9_\-]+$`, and server timestamps (`request.time`).

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read on `/students/stu-101`**: `auth = null` -> DENIED.
2. **Self-promotion in `/users/{uid}` create**: Parent creates `{ role: "admin", authorizedStudentIds: ["stu-101"] }` -> DENIED.
3. **Email spoofing without `email_verified`**: `{ email: "shivambharose60@gmail.com", email_verified: false }` writes `/holidays/h1` -> DENIED.
4. **Ghost / Shadow field injection in `/holidays/h1`**: Valid Admin adds `{ ..., shadowBypass: true }` -> DENIED by `hasOnly`.
5. **Client timestamp forgery in `/holidays/h1`**: Valid Admin sends `createdAt: Timestamp(2020-01-01)` instead of `request.time` -> DENIED.
6. **Parent reading unauthorized child in `/students/stu-102`**: Parent with `authorizedStudentIds: ["stu-101"]` reads `/students/stu-102` -> DENIED.
7. **Parent listing all `/feeRecords` without child filter**: Parent calls `list /feeRecords` unscoped -> DENIED by `resource.data.studentId in userData().authorizedStudentIds`.
8. **Student modifying their own marks in `/examScores/sc-1`**: Student updates `{ mathematics: 50 }` -> DENIED.
9. **Teacher declaring an emergency school holiday in `/holidays/h-emg`**: Teacher attempts create on `/holidays` -> DENIED (Admin/Principal only).
10. **Student reading `/teachers/tch-1` PII**: Student calls `get /teachers/tch-1` -> DENIED.
11. **Path ID Poisoning on `/notices/{id}`**: Admin creates document with invalid ID `bad/../id` or >128 chars -> DENIED by `isValidId()`.
12. **PII Leak across `/users/{otherUid}/private/info`**: Teacher reads another user's private contact doc -> DENIED.
