import React from 'react'

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' }
]

export const ROLE_OPTIONS = [
  { value: 'user', label: 'User' },
  { value: 'doctor', label: 'Doctor' }
]

const inputClassName =
  'w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100'

const ProfileFormFields = ({ formData, onChange, email, disabled = false }) => {
  const handleFieldChange = (event) => {
    const { name, value } = event.target
    onChange(name, value)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="md:col-span-2">
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Full Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleFieldChange}
          disabled={disabled}
          className={inputClassName}
          placeholder="Enter your full name"
        />
      </div>

      <div className="md:col-span-2">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={email}
          disabled
          className={`${inputClassName} bg-gray-50 text-gray-500`}
        />
      </div>

      <div>
        <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-2">
          Age
        </label>
        <input
          id="age"
          name="age"
          type="number"
          min="1"
          value={formData.age}
          onChange={handleFieldChange}
          disabled={disabled}
          className={inputClassName}
          placeholder="Age"
        />
      </div>

      <div>
        <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-2">
          Gender
        </label>
        <select
          id="gender"
          name="gender"
          value={formData.gender}
          onChange={handleFieldChange}
          disabled={disabled}
          className={inputClassName}
        >
          <option value="">Select gender</option>
          {GENDER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
          Role
        </label>
        <select
          id="role"
          name="role"
          value={formData.role}
          onChange={handleFieldChange}
          disabled={disabled}
          className={inputClassName}
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="height" className="block text-sm font-medium text-gray-700 mb-2">
          Height (cm)
        </label>
        <input
          id="height"
          name="height"
          type="number"
          min="1"
          value={formData.height}
          onChange={handleFieldChange}
          disabled={disabled}
          className={inputClassName}
          placeholder="Height in cm"
        />
      </div>

      <div>
        <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-2">
          Weight (kg)
        </label>
        <input
          id="weight"
          name="weight"
          type="number"
          min="1"
          step="0.1"
          value={formData.weight}
          onChange={handleFieldChange}
          disabled={disabled}
          className={inputClassName}
          placeholder="Weight in kg"
        />
      </div>
    </div>
  )
}

export default ProfileFormFields
