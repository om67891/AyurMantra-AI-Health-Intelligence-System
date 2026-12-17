import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useUser } from '../context/UserContext'
import { useAuth } from '../context/AuthContext'

export default function Settings() {
  const { preferences, updatePreferences, profile } = useUser()
  const { user, logout } = useAuth()
  const [edits, setEdits] = useState({})

  const mode = edits.dietMode ?? preferences.dietMode ?? 'auto'
  const dietaryPreference = edits.dietaryPreference ?? preferences.dietaryPreference ?? 'any'
  const allergies = edits.allergies ?? preferences.allergies ?? ''
  const goal = edits.goal ?? preferences.goal ?? 'balance'

  const save = (nextValues) => {
    try {
      const settings = {
        dietMode: nextValues.dietMode,
        dietaryPreference: nextValues.dietaryPreference,
        allergies: (nextValues.allergies || '').trim().slice(0, 120),
        goal: nextValues.goal,
        language: 'EN',
        measurement: 'metric'
      }
      localStorage.setItem('ayur:preferences:' + user.id, JSON.stringify(settings))
      updatePreferences(settings)
      setEdits({})
      toast.success('Preferences saved on this device.')
    } catch {
      toast.error('Unable to save preferences in this browser.')
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1>Settings</h1>
      <section className="panel space-y-3">
        <h2>My account</h2>
        <p>
          {profile.name} · {user.email}
        </p>
        <Link className="text-green-700 underline" to="/profile">
          Edit profile
        </Link>
      </section>
      <section className="panel space-y-5">
        <h2>Preferences</h2>
        <label className="grid gap-2">
          Diet planning
          <select
            className="border p-3 rounded-lg"
            value={mode}
            onChange={(e) => setEdits((prev) => ({ ...prev, dietMode: e.target.value }))}
          >
            <option value="auto">Offer AI or recent-meal drafts</option>
            <option value="custom">Choose each dish manually</option>
          </select>
        </label>
        <label className="grid gap-2">
          Dietary preference (used by AI meal &amp; seasonal guides)
          <select
            className="border p-3 rounded-lg"
            value={dietaryPreference}
            onChange={(e) => setEdits((prev) => ({ ...prev, dietaryPreference: e.target.value }))}
          >
            <option value="any">No specific restriction</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="eggetarian">Eggetarian</option>
          </select>
        </label>
        <label className="grid gap-2">
          Wellness goal
          <select
            className="border p-3 rounded-lg"
            value={goal}
            onChange={(e) => setEdits((prev) => ({ ...prev, goal: e.target.value }))}
          >
            <option value="balance">Balanced daily wellness</option>
            <option value="light_digestion">Lighter digestion</option>
            <option value="nourish">Nourishing &amp; steady weight support</option>
            <option value="energy">Sustained daytime energy</option>
          </select>
        </label>
        <label className="grid gap-2">
          Allergies or foods to avoid (optional, comma-separated)
          <input
            type="text"
            maxLength={120}
            className="border p-3 rounded-lg"
            placeholder="e.g. peanuts, shellfish, lactose"
            value={allergies}
            onChange={(e) => setEdits((prev) => ({ ...prev, allergies: e.target.value }))}
          />
        </label>
        <p>
          Language · English
          <br />
          <span className="text-sm text-gray-600">Translations are currently unavailable.</span>
        </p>
        <p>Measurements · Metric (kg, cm, g)</p>
        <div className="flex gap-5 flex-wrap">
          <button
            className="cta"
            onClick={() => save({ dietMode: mode, dietaryPreference, allergies, goal })}
          >
            Save preferences
          </button>
          <button
            onClick={() =>
              confirm('Reset diet preferences on this device?') &&
              save({ dietMode: 'auto', dietaryPreference: 'any', allergies: '', goal: 'balance' })
            }
          >
            Reset preferences
          </button>
        </div>
      </section>
      <button
        className="text-red-700 font-medium"
        onClick={async () => {
          if (!confirm('Sign out of AyurMantra?')) return
          try {
            await logout()
          } catch {
            toast.error('Sign-out failed. Please try again.')
          }
        }}
      >
        Sign out
      </button>
    </div>
  )
}
