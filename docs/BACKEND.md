# SadanLearn — Backend Services & Integration Contract

> **Owner:** Member 4 — Backend + MongoDB Engineer  
> **Architecture:** Next.js Server Actions / Route Handlers $\to$ Zod Validation $\to$ Authorization Guards $\to$ MongoDB Node.js Driver

---

## 1. Security & Authorization Model

Never rely solely on frontend role checks or hidden UI buttons. All server functions enforce:

1. **Authentication (`requireAuthSession`):** Validates the HTTP-only JWT session cookie (`sadanlearn_session`).
2. **Input Validation (`validateInput`):** Validates all payloads using Zod schemas before touching the database.
3. **Resource-Level Authorization ([`src/lib/permissions/authorization.ts`](../src/lib/permissions/authorization.ts)):**
   - `requireClassAccess(userId, classId, role)`: Ensures a student is actively enrolled in `classId` or a teacher is assigned to `classId`.
   - `requireTeacherAssignment(teacherId, classId, subjectId?)`: Ensures a teacher is assigned to the specific class and subject before creating/modifying notes or homework.
   - `requireSubmissionAccess(userId, role, submissionId)`:
     - **Student:** Can only access their own submission (`submission.studentId === session.id`).
     - **Teacher:** Can only access submissions for homework belonging to their assigned classes.
   - `requireNoteOwnership()` & `requireHomeworkOwnership()`: Prevents teachers from editing or deleting another teacher's resources.

---

## 2. Validation Schemas (Zod)

Defined in [`src/lib/validators/schemas.ts`](../src/lib/validators/schemas.ts):

- `createNoteSchema` / `updateNoteSchema`
- `createHomeworkSchema` / `updateHomeworkSchema`
- `submissionSchema` / `gradeSubmissionSchema`
- `announcementSchema` (enforces `targetId` when `targetType` is `CLASS` or `SUBJECT`)
- `studyPlanSchema` / `studyTaskSchema`

---

## 3. Core Backend Services

### Notes Service ([`src/lib/services/notes.service.ts`](../src/lib/services/notes.service.ts))
- `createNote(input)` — Teacher/Admin only; verifies teacher assignment.
- `getNotes(filters)` — Filters by `classId`, `subjectId`, `teacherId`; enforces `requireClassAccess`.
- `getNote(noteId)` — Returns single note; enforces `requireClassAccess`.
- `updateNote(noteId, input)` — Author teacher or Admin only.
- `deleteNote(noteId)` — Author teacher or Admin only.

### Homework Service ([`src/lib/services/homework.service.ts`](../src/lib/services/homework.service.ts))
- `createHomework(input)` — Teacher/Admin only; verifies teacher assignment.
- `getHomework(filters)` — Filters by `classId`, `subjectId`, `teacherId`, `status`.
- `getHomeworkById(homeworkId)` — Enforces `requireClassAccess`.
- `updateHomework(homeworkId, input)` — Author teacher or Admin only.
- `deleteHomework(homeworkId)` — Author teacher or Admin only.
- `getStudentHomework(studentId)` — Returns active homework across all enrolled classes with the student's submission status attached.

### Submissions Service ([`src/lib/services/submissions.service.ts`](../src/lib/services/submissions.service.ts))
- `createSubmission(input)` — Student only; verifies enrollment, checks deadline (`SUBMITTED` vs `LATE`), prevents duplicate submissions.
- `getSubmission(submissionId)` — Enforces `requireSubmissionAccess`.
- `getTeacherSubmissions(teacherId, filters?)` — Returns submissions restricted to the teacher's assigned classes.
- `gradeSubmission(submissionId, input)` — Assigned teacher or Admin only.

### Announcements Service ([`src/lib/services/announcements.service.ts`](../src/lib/services/announcements.service.ts))
- `createAnnouncement(input)` — Teacher/Admin only; supports `ALL`, `CLASS`, and `SUBJECT` targeting.
- `getAnnouncements(filters?)` — Automatically scopes visible announcements to the user's role and enrolled/assigned classes, filtering out expired notices.
- `deleteAnnouncement(announcementId)` — Author or Admin only.

### Study Planner Persistence ([`src/lib/services/planner.service.ts`](../src/lib/services/planner.service.ts))
- `saveStudyPlan(input)`, `getStudentStudyPlan(studentId)`, `createStudyTask(input)`, `createStudyTasksBatch(planId, tasks)`, `getStudentStudyTasks(studentId, planId?)`, `updateStudyTaskStatus(taskId, completed)`, `deleteStudyPlan(planId)`.
- *Note:* Scheduling and generation algorithms are owned by Member 5.

---

## 4. GridFS File Streaming API

**Endpoint:** `GET /api/files/[bucket]/[id]`  
**Handler:** [`src/app/api/files/[bucket]/[id]/route.ts`](../src/app/api/files/[bucket]/[id]/route.ts)

- Requires valid authenticated session (`401 Unauthorized` if missing).
- Validates bucket name (`notes`, `homework`, `submissions`, `school-assets`) and ObjectId format (`400 Bad Request`).
- Streams binary file directly from MongoDB GridFS with `Content-Type`, `Content-Disposition`, `Content-Length`, and `X-Content-Type-Options: nosniff`.

---

## 5. Frontend Integration Contract (Member 3)

Exported from [`src/lib/contracts/lms-contract.ts`](../src/lib/contracts/lms-contract.ts).  
All functions return `ActionResult<T>`:

```ts
interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
}
```

| Function | Signature | Return Type |
|:---|:---|:---|
| `createHomework` | `(input: CreateHomeworkInput)` | `Promise<ActionResult<HomeworkItem>>` |
| `getStudentHomework` | `(studentId: string)` | `Promise<ActionResult<HomeworkItem[]>>` |
| `submitHomework` | `(input: SubmissionInput)` | `Promise<ActionResult<SubmissionItem>>` |
| `getTeacherSubmissions` | `(teacherId: string, homeworkId?: string)` | `Promise<ActionResult<SubmissionItem[]>>` |
