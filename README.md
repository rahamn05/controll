## API Endpoints

Base URL: `https://controlled-submission.onrender.com`

### Health & Auth
- `GET /` — API health check (`SubmitFlow API is running`)
- `POST /api/auth/login` — Authenticate user and issue JWT Bearer token
- `GET /api/auth/me` — Fetch currently authenticated user profile (`protect`)

### Users (Admin Account Management)
- `GET /api/users` — List users (`protect`, `adminOnly`)
- `POST /api/users` — Create faculty or student account (`protect`, `adminOnly`)
- `PATCH /api/users/:id/graduate` — Mark student as graduated (`protect`, `adminOnly`)
- `PATCH /api/users/:id/status` — Activate/deactivate user account (`protect`, `adminOnly`)

### Assignments (Faculty / Admin Create & Deadlines)
- `GET /api/assignments` — List active assignments (`protect`)
- `POST /api/assignments` — Create assignment with deadline (`protect`, `facultyOrAdmin`)
- `PATCH /api/assignments/:id` — Edit assignment details or deadline (`protect`, `facultyOrAdmin`)
- `PATCH /api/assignments/:id/status` — Toggle active state (`protect`, `facultyOrAdmin`)

### Submissions (Student Upload, Faculty/Admin Review)
- `GET /api/submissions` — Own submissions for students; all submissions for faculty/admin (`protect`)
- `POST /api/submissions` — Upload PDF before deadline (`protect`, student only)
- `GET /api/submissions/assignment/:assignmentId` — Submissions for one assignment (`protect`, `facultyOrAdmin`)
- `GET /api/submissions/:id/download` — Download PDF (`protect`, owner or `facultyOrAdmin`)
- `PATCH /api/submissions/:id/status` — Update review status (`protect`, `facultyOrAdmin`)
