# STEMXPLORE

A STEM learning platform for students and teachers. Learners work through Science, Technology, Engineering and Mathematics modules, take a quiz for each one, earn certificates as they progress, and can challenge friends to live multiplayer quiz games. Teachers can link students to their account and follow their progress.

Built with React + TypeScript + Vite on Firebase (Auth, Firestore, Storage, Cloud Functions).

> This started as an inherited senior project and was then extended with certificates, progress tracking, live multiplayer games and teacher–student linking.

---

## Features

### Learning
- **Modules**: each module has a video or document, slides, and a list of activities.
- **Quizzes**: one quiz per module, with a full answer review at the end.
- **Completion tracking**: a module counts as completed when the quiz score is **70% or higher**. Completed modules get a "Completed" badge on the module list.

### Certificates & progress
- Students earn a certificate every **5** completed modules; teachers every **10**.
- A progress bar on the Profile page shows how close you are to the next certificate.
- Certificates can be downloaded as a **PDF** (generated in the browser with `html2canvas-pro` + `jsPDF`).

### Live multiplayer quiz ("Play with Friends")
- The host picks one or more modules; their questions are combined and shuffled.
- Friends join with a **6-character room code** and wait in a live lobby.
- 20 seconds per question, colored answer buttons, a live scoreboard and a 3-second answer reveal.
- Scoring rewards speed: `1000 − (time taken in ms / 20)` for a correct answer. Ties are broken by the fastest average answer time.
- Background music and sound effects are generated with the **Web Audio API** (no audio files).
- Each player's results are saved and shown under **Game History** on their Profile.

### Teachers & students
- Users choose **Student** or **Teacher** when registering.
- Teachers get a shareable **invite link**. A student who opens it while logged in is linked right away.
- Students can instead send a request using the teacher's email; the teacher approves or declines it.
- Teachers see **My Students**, with each student's progress and certificate count.

### Accounts
- Email/password sign-up and login, password reset by email, profile editing, profile photo upload and password change.
- Responsive layout that works on phones as well as desktop.

---

## Tech stack

| Area | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router |
| UI | Tailwind CSS v4, shadcn/ui (Radix), lucide-react icons, sonner toasts |
| Backend | Firebase Auth, Cloud Firestore, Cloud Storage, Cloud Functions |
| PDF | html2canvas-pro, jsPDF |

---

## Project structure

```
src/
  App.tsx                 Routes
  pages/                  One file per page (Landing, Login, Modules, Quiz, Profile, Game*, ...)
  components/
    layout/               Header, Footer, AvatarMenu
    profile/              GameHistory, TeacherPanel, StudentTeacherLink
    ui/                   shadcn/ui components
  lib/
    firebase.ts           Firebase setup
    certificates.ts       Module completion + certificate logic
    gameRoom.ts           Multiplayer room logic (create / join / answer / subscribe)
    teacherLinks.ts       Teacher–student linking
    sounds.ts             Web Audio sounds and music
    downloadCertificate.tsx  Certificate -> PDF
  hooks/                  useAuth, useRedirectIfLoggedIn
  types/                  Shared TypeScript types
functions/src/index.ts    Cloud Functions (createUser, chatWithRick)
firestore.rules           Firestore security rules
firestore.indexes.json    Firestore indexes
storage.rules             Storage security rules
```

### Firestore collections

| Collection | Purpose |
| --- | --- |
| `users/{uid}` | Profile: name, email, role, school, birthdate, photo, teacher invite code |
| `modules/{id}` | Learning content and quiz questions (read-only from the app) |
| `quizResults/{id}` | Every quiz attempt |
| `moduleCompletions/{uid_moduleId}` | One entry per passed module |
| `certificates/{uid_mN}` | Certificates earned |
| `gameRooms/{roomId}` (+ `players/{uid}`) | Live game rooms |
| `gameHistory/{id}` | Per-player result of finished games |
| `teacherLinks/{teacherId_studentId}` | Teacher–student links (pending / approved) |

---

## Running it locally

Requirements: **Node.js 20+** and a Firebase project.

```bash
npm install
npm run dev          # http://localhost:5173
```

Other scripts:

```bash
npm run build        # type-check and build to dist/
npm run preview      # preview the production build
npm run lint
```

### Using your own Firebase project

1. Create a project in the [Firebase console](https://console.firebase.google.com/) and turn on **Authentication (Email/Password)**, **Firestore** and **Storage**.
2. Add a Web app, then copy its config into `src/lib/firebase.ts`.
   (A Firebase *web* config is not a secret. Access is controlled by `firestore.rules` and `storage.rules`.)
3. Install the Firebase CLI and deploy the rules and indexes:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
4. (Optional) Put the signature images used on certificates in `public/certificate/`
   (`signature-1.png`, `signature-2.png`). They are not included in this repo.
5. Add module documents to the `modules` collection (fields: `id`, `title`, `description`, `docUrl`, `slideUrl`, `thumbnail`, `activities`, `quiz.questions[]`).

---

## Known limitations

This was built as a school project, so a few things are handled on the client that a production app would move to the server:

- **Roles are chosen by the user** at registration, so anyone can sign up as a teacher.
- **Game timing runs in the host's browser**: if the host closes the tab mid-game, the game stops.
- **Some modules share the same `id`** in the data. The list handles this, but those modules should be given unique IDs.

## Not finished

- **Rick, a STEM-only AI chat assistant.** The Cloud Function (`chatWithRick`, using Google Gemini) is written but has not been deployed, and the chat window in the app has not been built yet.

---

## Security note

Never commit `.env` files, service-account keys (`serviceAccountKey.json`) or API keys. They are listed in `.gitignore`. The Gemini key for Rick is read from Firebase Secret Manager (`GEMINI_API_KEY`), not from the code.
