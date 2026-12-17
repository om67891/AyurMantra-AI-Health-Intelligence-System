import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { UserProvider } from './context/UserContext'
import { DietProvider } from './context/DietContext'
import Layout from './components/common/Layout'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Questionnaire from './pages/Questionnaire'
import FoodDatabase from './pages/FoodDatabase'
import TrackHistory from './pages/TrackHistory'
import Consultancy from './pages/Consultancy'
import DietChartPage from './pages/DietChartPage'
import SeasonalTipsPage from './pages/SeasonalTipsPage'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import Chatbot from './pages/Chatbot'
import ProtectedRoute from './components/common/ProtectedRoute'

function AccountScope({ children }) {
  const { user } = useAuth()
  return <UserProvider key={user?.id || 'guest'}>{children}</UserProvider>
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AccountScope>
          <DietProvider>
            <Toaster position="top-center" toastOptions={{ duration: 3500 }} />
            <Routes>
              <Route path="/login" element={<Login />} />
              
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="profile" element={<Profile />} />
                <Route path="questionnaire" element={<Questionnaire />} />
                <Route path="food-database" element={<FoodDatabase />} />
                <Route path="track-history" element={<TrackHistory />} />
                <Route path="consultancy" element={<Consultancy />} />
                <Route path="chatbot" element={<Chatbot />} />
                <Route path="diet-chart" element={<DietChartPage />} />
                <Route path="seasonal-tips" element={<SeasonalTipsPage />} />
                <Route path="settings" element={<Settings />} />
              </Route>
              
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </DietProvider>
        </AccountScope>
      </AuthProvider>
    </Router>
  )
}

export default App
