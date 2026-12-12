# STEMXPLORE 🚀

**A playful STEM learning platform for students and teachers.**
Learners explore Science, Technology, Engineering and Mathematics modules, take a quiz for each one, earn PDF certificates, and challenge friends to **live multiplayer quiz battles**. Teachers link students to their class and follow their progress.

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black)

![STEMXPLORE landing page](docs/screenshots/landing.png)

<table>
  <tr>
    <td><img src="docs/screenshots/splash.png" alt="Animated rocket loading screen" /></td>
    <td><img src="docs/screenshots/modules.png" alt="Modules page" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Animated loading screen with a STEM fun fact</sub></td>
    <td align="center"><sub>Module library</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/landing-sections.png" alt="Landing page sections" /></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile-landing.png" alt="Mobile landing page" width="260" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-modules.png" alt="Mobile modules page" width="260" />
  <br /><sub>Fully responsive on phones</sub>
</p>

### 🎮 [Try the live demo →](https://fid05.github.io/stemxplore/)

The demo runs entirely in your browser: no sign-up needed and nothing is sent anywhere. You're signed in as a demo student, so you can take quizzes, earn a certificate, and play the multiplayer quiz against three computer players. Log in as the **Demo Teacher** to see the teacher dashboard. Videos and slides are only in the full version.

---

## Feature tour

| Live multiplayer quiz | Game lobby with room code |
| --- | --- |
| ![Live multiplayer quiz with scoreboard](docs/screenshots/game-play.png) | ![Game lobby](docs/screenshots/game-lobby.png) |
| **Quiz results** | **Downloadable PDF certificate** |
| ![Quiz result](docs/screenshots/quiz-result.png) | ![Certificate](docs/screenshots/certificate.png) |
| **Student progress and game history** | **Teacher dashboard** |
| ![Student progress](docs/screenshots/student-progress.png) | ![Teacher dashboard](docs/screenshots/teacher-dashboard.png) |

---

## Highlights

- ⚡ **Real-time multiplayer quiz game**, Kahoot-style: room codes, a live lobby, a synced 20-second timer and a live scoreboard, built on Firestore real-time listeners.
- 🏅 **Certificates and progress tracking**: a certificate every 5 completed modules, generated as a **PDF in the browser**.
- 👩‍🏫 **Teacher–student linking** with shareable invite links or email requests that the teacher approves, plus a dashboard of each student's progress.
- 🎉 **Built for kids**: an animated rocket loading screen, motion throughout, confetti celebrations, and cheerful sound effects synthesised with the **Web Audio API** (no audio files), with a mute switch.
- 🔐 **Firestore security rules**, so users can only read and write their own data. Teachers can see a student's progress only after the link is approved.
- 📱 **Responsive** from 320px phones up to desktop, and it respects the "reduce motion" accessibility setting.

---

## My contributions

This project started as an inherited senior project (module browsing, quizzes and accounts). I extended it with:

- Role selection (Student/Teacher), **certificates** with PDF download, and **progress tracking**
- The whole **live multiplayer quiz game**: room creation and joining, timer, scoring, answer reveal, sounds, results and game history
- **Teacher–student linking**: invite links, email requests with approve/decline, and a teacher dashboard
- **Kid-friendly UI**: loading screen, animations, confetti and sound design
- **Firestore security rules** and indexes
- A responsive layout, bug fixes (login redirects, password reset, direct links to module pages) and a codebase cleanup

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

### Fun for kids
- An animated **rocket loading screen** with twinkling stars and a random "Did you know?" STEM fact.
- Pages slide in, cards pop in one by one, floating STEM emoji, and squishy buttons.
- **Confetti** when you pass a quiz, earn a certificate or win a game.
- Soft sound effects (pops, sparkles, a happy jingle, and a gentle "try again"), with a **mute button** that is remembered.
- Animations and confetti switch off automatically when the device's "reduce motion" setting is on.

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
    SplashScreen.tsx      Animated loading screen
    FunLoader.tsx         Playful loading spinner
    SoundToggle.tsx       Mute button
    ui/                   shadcn/ui components
  lib/
    firebase.ts           Firebase setup
    certificates.ts       Module completion + certificate logic
    gameRoom.ts           Multiplayer room logic (create / join / answer / subscribe)
    teacherLinks.ts       Teacher–student linking
    sounds.ts             Web Audio sound effects and music
    confetti.ts           Canvas confetti (no library)
    downloadCertificate.tsx  Certificate -> PDF
  hooks/                  useAuth, useRedirectIfLoggedIn, useReveal
  demo/                   Demo mode: fake Firebase, sample data, computer players
  types/                  Shared TypeScript types
docs/screenshots/         Images used in this README
functions/src/index.ts    Cloud Function for the planned AI assistant (chatWithRick)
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

## How the demo works

`npm run build:demo` builds the same app with Firebase swapped out (see [`vite.config.ts`](vite.config.ts)). The app imports `firebase/auth`, `firebase/firestore` and `firebase/storage` as usual, but in demo mode those imports point to small fake versions in [`src/demo/fake/`](src/demo/fake). They keep data in the visitor's `localStorage`, including real-time listeners. The app code itself is unchanged. [`src/demo/bots.ts`](src/demo/bots.ts) adds computer players that join game rooms and answer questions, and a GitHub Actions workflow publishes the demo to GitHub Pages on every push.

```bash
npm run dev:demo     # demo at http://localhost:5173/stemxplore/
npm run build:demo   # demo build for GitHub Pages
```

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
4. Add module documents to the `modules` collection (fields: `id`, `title`, `description`, `docUrl`, `slideUrl`, `thumbnail`, `activities`, `quiz.questions[]`).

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
