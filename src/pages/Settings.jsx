import React, { useState } from 'react'
import { useUser } from '../context/UserContext'
import { useAuth } from '../context/AuthContext'
import { useDiet } from '../context/DietContext'

const Settings = () => {
  const { preferences, updatePreferences, profile, updateProfile } = useUser()
  const { updateDietMode } = useDiet()
  const { logout } = useAuth()
  
  const [settings, setSettings] = useState({
    notifications: preferences.notifications || true,
    emailUpdates: preferences.emailUpdates || false,
    darkMode: preferences.darkMode || false,
    language: preferences.language || 'EN',
    measurement: preferences.measurement || 'metric',
    dietMode: 'auto' // Will be connected to diet context
  })

  const [profileData, setProfileData] = useState({
    name: profile.name || '',
    email: profile.email || '',
    age: profile.age || '',
    gender: profile.gender || '',
    height: profile.height || '',
    weight: profile.weight || '',
    location: profile.location || ''
  })

  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  const handleToggle = (key) => {
    const newSettings = {
      ...settings,
      [key]: !settings[key]
    }
    setSettings(newSettings)
  }

  const handleSelectChange = (key, value) => {
    setSettings({
      ...settings,
      [key]: value
    })
  }

  const handleProfileChange = (key, value) => {
    setProfileData({
      ...profileData,
      [key]: value
    })
  }

  const handleSaveSettings = () => {
    setIsSaving(true)
    
    // Update preferences in context
    updatePreferences({
      notifications: settings.notifications,
      emailUpdates: settings.emailUpdates,
      darkMode: settings.darkMode,
      language: settings.language,
      measurement: settings.measurement
    })
    
    // Update diet mode
    updateDietMode(settings.dietMode)
    
    // Update profile
    updateProfile({
      name: profileData.name,
      email: profileData.email,
      age: parseInt(profileData.age) || profile.age,
      gender: profileData.gender,
      height: parseInt(profileData.height) || profile.height,
      weight: parseInt(profileData.weight) || profile.weight,
      location: profileData.location
    })
    
    // Show success message
    setTimeout(() => {
      setIsSaving(false)
      setSaveMessage('Settings saved successfully!')
      setTimeout(() => setSaveMessage(''), 3000)
    }, 1000)
  }

  const handleResetSettings = () => {
    if (window.confirm('Reset all settings to default values?')) {
      setSettings({
        notifications: true,
        emailUpdates: false,
        darkMode: false,
        language: 'EN',
        measurement: 'metric',
        dietMode: 'auto'
      })
      
      setProfileData({
        name: 'Priya Patel',
        email: 'priya@example.com',
        age: 28,
        gender: 'female',
        height: 162,
        weight: 58,
        location: 'Mumbai, India'
      })
    }
  }

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      try {
        await logout()
        window.location.href = '/login'
      } catch (error) {
        setSaveMessage(error.message || 'Unable to logout right now.')
      }
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-2">Manage your account preferences and application settings</p>
        </div>

        <div className="space-y-8">
          {/* Profile Section */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Profile Information</h2>
            <div className="flex items-center space-x-6 mb-6">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center text-white text-2xl font-bold">
                {profile.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1">
                <p className="text-gray-600">Your profile information is used to personalize your Ayurvedic experience</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={profileData.name}
                  onChange={(e) => handleProfileChange('name', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={profileData.email}
                  onChange={(e) => handleProfileChange('email', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                <input
                  type="number"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={profileData.age}
                  onChange={(e) => handleProfileChange('age', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                <select
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={profileData.gender}
                  onChange={(e) => handleProfileChange('gender', e.target.value)}
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={profileData.height}
                  onChange={(e) => handleProfileChange('height', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={profileData.weight}
                  onChange={(e) => handleProfileChange('weight', e.target.value)}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={profileData.location}
                  onChange={(e) => handleProfileChange('location', e.target.value)}
                  placeholder="City, Country"
                />
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Preferences</h2>
            <div className="space-y-4">
              {[
                { key: 'notifications', label: 'Push Notifications', description: 'Receive alerts for meals, reminders, and health tips' },
                { key: 'emailUpdates', label: 'Email Updates', description: 'Weekly health reports and Ayurvedic insights' },
                { key: 'darkMode', label: 'Dark Mode', description: 'Use dark theme across the application' }
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{item.label}</div>
                    <div className="text-sm text-gray-600">{item.description}</div>
                  </div>
                  <button
                    onClick={() => handleToggle(item.key)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      settings[item.key] ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      settings[item.key] ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Ayurvedic Settings */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Ayurvedic Settings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Language</label>
                <select 
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={settings.language}
                  onChange={(e) => handleSelectChange('language', e.target.value)}
                >
                  <option value="EN">English</option>
                  <option value="HI">हिंदी</option>
                  <option value="TA">தமிழ்</option>
                  <option value="TE">తెలుగు</option>
                  <option value="KN">ಕನ್ನಡ</option>
                  <option value="ML">മലയാളം</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Measurement System</label>
                <select 
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={settings.measurement}
                  onChange={(e) => handleSelectChange('measurement', e.target.value)}
                >
                  <option value="metric">Metric (kg, cm)</option>
                  <option value="imperial">Imperial (lbs, ft)</option>
                  <option value="ayurvedic">Ayurvedic (Traditional)</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Diet Planning Mode</label>
                <select 
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={settings.dietMode}
                  onChange={(e) => handleSelectChange('dietMode', e.target.value)}
                >
                  <option value="auto">Auto-generated (Recommended)</option>
                  <option value="custom">Customize Myself</option>
                  <option value="doctor" disabled>Doctor Review (Coming Soon)</option>
                </select>
                <p className="text-sm text-gray-500 mt-2">
                  Controls how your diet plan is generated and who can modify it
                </p>
              </div>
            </div>
          </div>

          {/* Account Actions */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Actions</h2>
            <div className="space-y-4">
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <h3 className="font-medium text-red-900 mb-2">Danger Zone</h3>
                <p className="text-sm text-red-700 mb-4">
                  These actions are irreversible. Please proceed with caution.
                </p>
                <div className="flex space-x-4">
                  <button
                    onClick={handleResetSettings}
                    className="px-4 py-2 border border-red-300 text-red-700 rounded-lg font-medium hover:bg-red-50"
                  >
                    Reset All Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
                  >
                    Logout
                  </button>
                </div>
              </div>
              
              {saveMessage && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-green-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-green-700">{saveMessage}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 pt-6">
            <button
              onClick={handleResetSettings}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
            >
              Reset
            </button>
            <button
              onClick={handleSaveSettings}
              disabled={isSaving}
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
