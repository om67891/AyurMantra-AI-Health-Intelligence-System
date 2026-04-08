import React, { useEffect, useState } from 'react'
import ProfileFormFields from './ProfileFormFields'

const RequiredProfileModal = ({ open, profile, email, saving, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    role: 'user',
    height: '',
    weight: ''
  })

  useEffect(() => {
    if (!open) {
      return
    }

    setFormData({
      name: profile.name || '',
      age: profile.age || '',
      gender: profile.gender || '',
      role: profile.role || 'user',
      height: profile.height || '',
      weight: profile.weight || ''
    })
  }, [open, profile])

  if (!open) {
    return null
  }

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit(formData)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-white/70 overflow-hidden">
        <div className="bg-gradient-to-r from-green-50 via-white to-blue-50 px-8 py-6 border-b border-gray-100">
          <div className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-green-800">
            Required Profile Setup
          </div>
          <h2 className="mt-3 text-2xl font-bold text-gray-900">Complete your basic profile</h2>
          <p className="mt-2 text-sm text-gray-600">
            These details are required before continuing so we can personalize the dashboard and save your profile to Supabase.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="px-8 py-7 space-y-6">
          <ProfileFormFields formData={formData} onChange={handleFieldChange} email={email} disabled={saving} />

          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving profile...' : 'Save and continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RequiredProfileModal
