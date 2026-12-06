# SadanLearn — Database Architecture & Schema Documentation

> **Owner:** Member 4 — Backend + MongoDB Engineer  
> **Database:** MongoDB Atlas (via MongoDB Node.js Native Driver `mongodb` v7.x)  
> **Note:** MongoDB does not use Prisma or SQL migrations. Indexes and seed data are managed via native scripts.

---

## 1. Connection & Client Singleton

The MongoDB connection is managed in [`src/lib/db/mongodb.ts`](../src/lib/db/mongodb.ts) using a reusable `MongoClient` singleton cached on `global._mongoClientPromise` in development to prevent connection pool exhaustion during Next.js hot reloads.

### Environment Variables

Configure these in `.env.local` (see `.env.example`):

```env
MONGODB_URI="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority"
MONGODB_DB_NAME="sadanlearn"
```

---

## 2. Collections (20 Core Collections)

Defined in [`src/lib/db/collections.ts`](../src/lib/db/collections.ts) and typed in [`src/types/database.ts`](../src/types/database.ts):

| Collection | Purpose | Key Foreign Keys (`ObjectId`) |
|:---|:---|:---|
| `users` | Authentication accounts & roles (`STUDENT`, `TEACHER`, `ADMIN`) | — |
| `students` | Student profile details (roll number, grade, section) | `userId` $\to$ `users._id` |
| `teachers` | Teacher profile details (employee ID, designation) | `userId` $\to$ `users._id` |
| `classes` | Academic classes & sections (e.g., Class 8A) | `classTeacherId` $\to$ `users._id` |
| `subjects` | Academic subjects with syllabus codes | — |
| `enrollments` | Student-to-class membership | `studentId` $\to$ `users._id`, `classId` $\to$ `classes._id` |
| `teacherAssignments` | Teacher-to-class+subject teaching assignments | `teacherId` $\to$ `users._id`, `classId` $\to$ `classes._id`, `subjectId` $\to$ `subjects._id` |
| `notes` | Teacher-uploaded study materials & PDFs | `teacherId`, `classId`, `subjectId`, `fileId` (GridFS) |
| `homework` | Assignments created by teachers | `teacherId`, `classId`, `subjectId`, `attachmentFileId` (GridFS) |
| `submissions` | Student homework submissions & grading | `homeworkId` $\to$ `homework._id`, `studentId` $\to$ `users._id`, `fileId` (GridFS) |
| `announcements` | School, class, or subject notices | `authorId` $\to$ `users._id`, `targetId` (optional `classId` / `subjectId`) |
| `studyPlans` | Student study planner configurations | `studentId` $\to$ `users._id` |
| `studyTasks` | Individual scheduled tasks in a study plan | `planId` $\to$ `studyPlans._id`, `studentId`, `subjectId` |
| `educationalContent` | Knowledge hub articles, videos, and resources | `subjectId`, `authorId`, `fileId` (GridFS) |
| `languageLessons` | Kannada, Hindi, and English lessons | `authorId` |
| `quizzes` | Assessment definitions | `subjectId`, `classId`, `teacherId` |
| `quizQuestions` | Questions belonging to a quiz | `quizId` $\to$ `quizzes._id` |
| `quizAttempts` | Student quiz submissions & scores | `quizId` $\to$ `quizzes._id`, `studentId` $\to$ `users._id` |
| `careerOpportunities` | Scholarships, competitions, and workshops | `postedBy` $\to$ `users._id` |
| `aiRequests` | Audit/usage log for AI solver & language requests | `userId` $\to$ `users._id` |

---

## 3. Indexes

Query-driven indexes are defined in [`src/lib/db/indexes.ts`](../src/lib/db/indexes.ts):

| Collection | Index Keys | Type | Purpose |
|:---|:---|:---|:---|
| `users` | `{ email: 1 }` | Unique | Fast login lookup & unique email constraint |
| `users` | `{ role: 1 }` | Standard | Role-based queries |
| `students` | `{ userId: 1 }` | Unique | 1-to-1 link to `users` |
| `teachers` | `{ userId: 1 }` | Unique | 1-to-1 link to `users` |
| `classes` | `{ grade: 1, section: 1 }` | Unique | Unique class+section identifier |
| `subjects` | `{ code: 1 }` | Unique | Unique subject syllabus code |
| `enrollments` | `{ studentId: 1, classId: 1 }` | Unique | Prevent duplicate enrollments & verify class access |
| `teacherAssignments` | `{ teacherId: 1, classId: 1, subjectId: 1 }` | Unique | Enforce teaching assignment authorization |
| `notes` | `{ classId: 1, subjectId: 1 }` | Compound | Fast note filtering by class & subject |
| `homework` | `{ classId: 1, dueDate: 1 }` | Compound | Upcoming homework queries sorted by due date |
| `submissions` | `{ homeworkId: 1, studentId: 1 }` | Unique | One submission per student per homework |
| `announcements` | `{ targetType: 1, targetId: 1 }` | Compound | Targeted announcement retrieval |
| `studyPlans` | `{ studentId: 1 }` | Standard | Student active plan lookup |
| `studyTasks` | `{ studentId: 1, scheduledDate: 1 }` | Compound | Scheduled task calendar queries |

---

## 4. GridFS File Storage

Large binary files (PDFs, images, DOCX) are **never** stored inside ordinary MongoDB documents. Instead, they are stored in MongoDB GridFS buckets ([`src/lib/db/gridfs.ts`](../src/lib/db/gridfs.ts)) and referenced by `fileId: ObjectId`.

### Buckets & Limits

| Bucket Name | Purpose | Max File Size | Allowed MIME Types |
|:---|:---|:---|:---|
| `notes` | Teacher revision notes & worksheets | 25 MB | PDF, DOC, DOCX, PNG, JPEG |
| `homework` | Assignment instruction sheets | 25 MB | PDF, DOC, DOCX, PNG, JPEG |
| `submissions` | Student homework uploads | 10 MB | PDF, DOC, DOCX, PNG, JPEG |
| `school-assets` | School banners, logos, public PDFs | 10 MB | PNG, JPEG, WEBP, SVG, PDF |

---

## 5. Setup & Seeding

1. Copy `.env.example` to `.env.local` and set your `MONGODB_URI` and `AUTH_SECRET`.
2. Create database indexes:
   ```bash
   npm run db:indexes
   ```
3. Populate development seed data:
   ```bash
   npm run db:seed
   ```
