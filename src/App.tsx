import './App.css'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { useCallback, useEffect, useState } from 'react'
import SplashScreen from './components/SplashScreen'
import DemoBanner from './components/DemoBanner'
import { useAuth } from './hooks/useAuth'
import { playPop } from './lib/sounds'
import Login from './pages/Login'
import Landing from './pages/Landing'
import Modules from './pages/Modules'
import Module from './pages/Module'
import Quiz from './pages/Quiz'
import QuizResult from './pages/QuizResult'
import PrivateRoute from './components/PrivateRoute'
import Profile from './pages/Profile'
import Register from './pages/Register'
import CreateGameRoom from './pages/CreateGameRoom'
import { Toaster } from '@/components/ui/sonner'
import GameLobby from './pages/GameLobby'
import GamePlay from './pages/GamePlay'
import GameResults from './pages/GameResults'
import JoinGameRoom from './pages/JoinGameRoom'
import TeacherInvite from './pages/TeacherInvite'

const SPLASH_KEY = "stemx-splash-shown"

function shouldShowSplash() {
  try {
    return sessionStorage.getItem(SPLASH_KEY) !== "1"
  } catch {
    return true
  }
}

/** Plays a soft "pop" for every button/link click. Add data-silent to an element to skip it. */
function useClickSounds() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest("button, a, [role='button'], [role='menuitem']")
      if (!el || el.closest("[data-silent]") || (el as HTMLButtonElement).disabled) return
      playPop()
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])
}

function App() {
  const { loading } = useAuth()
  const [showSplash, setShowSplash] = useState(shouldShowSplash)
  useClickSounds()

  const hideSplash = useCallback(() => {
    setShowSplash(false)
    try {
      sessionStorage.setItem(SPLASH_KEY, "1")
    } catch {
      // ignore — splash will just show again next time
    }
  }, [])

  return (
    // basename lets the app live in a sub-folder (GitHub Pages demo: /stemxplore/)
    <Router basename={import.meta.env.BASE_URL.replace(/\/$/, "") || "/"}>
      <DemoBanner />
      {showSplash && <SplashScreen ready={!loading} onDone={hideSplash} />}
      <Toaster richColors position="top-center" />
      <AnimatedRoutes />
    </Router>
  )
}

/** Re-mounts the page wrapper on every navigation so each page slides in. */
function AnimatedRoutes() {
  const location = useLocation()
  // All questions of one quiz (/quiz/7/1, /quiz/7/2, ...) share one key so the
  // Quiz page is NOT re-created between questions — otherwise earlier answers are lost.
  const pageKey = location.pathname.replace(/^\/quiz\/([^/]+)\/\d+$/, "/quiz/$1")

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div key={pageKey} className="page-transition">
      <Routes location={location}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/modules" element={<Modules />} />
        <Route path="/invite/:code" element={<TeacherInvite />} />
        <Route 
  path="/game/join" 
  element={
    <PrivateRoute>
      <JoinGameRoom />
    </PrivateRoute>
  }
/>

        <Route 
  path="/game/:roomId/results" 
  element={
    <PrivateRoute>
      <GameResults />
    </PrivateRoute>
  }
/>
        <Route 
  path="/game/:roomId/play" 
  element={
    <PrivateRoute>
      <GamePlay />
    </PrivateRoute>
  }
/>
        <Route 
  path="/game/:roomId/lobby" 
  element={
    <PrivateRoute>
      <GameLobby />
    </PrivateRoute>
  }
/>
        <Route 
          path="/module/:id" 
          element={
          <PrivateRoute>
            <Module />
          </PrivateRoute>
          }
        />
        <Route 
          path="/quiz/:id/:questionNumber" 
          element={
          <PrivateRoute>
            <Quiz />
          </PrivateRoute>
          }
        />
        <Route 
          path="/quiz/:id/result" 
          element={
            <PrivateRoute>
              <QuizResult />
            </PrivateRoute>
          }
        />
        <Route 
          path="/game/create" 
          element={
            <PrivateRoute>
              <CreateGameRoom />
            </PrivateRoute>
          }
        />
        
      </Routes>
    </div>
  )
}

export default App