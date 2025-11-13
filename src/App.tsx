import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { MainLayout, ErrorBoundary } from '@/components'
import { NotificationProvider } from '@/components/Notifications'
import { useAppStore } from '@/stores/appStore'
import { useEffect } from 'react'

// Pages
import Dashboard from '@/pages/Dashboard'
import Versions from '@/pages/Versions'
import Downloads from '@/pages/Downloads'
import Profiles from '@/pages/Profiles'
import Settings from '@/pages/Settings'
import About from '@/pages/About'

// App Content Component
const AppContent: React.FC = () => {
  const { darkMode, setDarkMode } = useAppStore()

  // Apply dark mode to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  // Check system preference for theme
  useEffect(() => {
    const { settings } = useAppStore.getState()
    if (settings.theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      setDarkMode(prefersDark)
    } else if (settings.theme === 'dark') {
      setDarkMode(true)
    } else {
      setDarkMode(false)
    }

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e: MediaQueryListEvent) => {
      if (settings.theme === 'system') {
        setDarkMode(e.matches)
      }
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return (
    <Router>
      <NotificationProvider>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="versions" element={<Versions />} />
            <Route path="downloads" element={<Downloads />} />
            <Route path="profiles" element={<Profiles />} />
            <Route path="settings" element={<Settings />} />
            <Route path="about" element={<About />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </NotificationProvider>
    </Router>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  )
}

export default App