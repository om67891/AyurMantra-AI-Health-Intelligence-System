import React, { useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { useUser } from '../context/UserContext'
import { supabase } from '../lib/supabase'

const CONSULTATION_TABLE =
  import.meta.env.VITE_SUPABASE_CONSULTATION_TABLE || 'consultation_appointments'
const CONSULTATION_EMAIL_ENDPOINT = import.meta.env.VITE_CONSULTATION_EMAIL_ENDPOINT
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

const DEFAULT_LOCATION = {
  latitude: 19.076,
  longitude: 72.8777,
  city: 'Mumbai'
}

const INITIAL_FORM = {
  clinicName: '',
  doctorName: '',
  appointmentDate: '',
  appointmentTime: '',
  location: '',
  consultationType: 'In-person',
  notes: ''
}

const loadGoogleMapsScript = (apiKey) =>
  new Promise((resolve, reject) => {
    if (!apiKey) {
      reject(new Error('Google Maps API key is missing.'))
      return
    }

    if (window.google?.maps?.places) {
      resolve(window.google)
      return
    }

    const existingScript = document.getElementById('google-maps-script')
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.google))
      existingScript.addEventListener('error', () => reject(new Error('Unable to load Google Maps script.')))
      return
    }

    const script = document.createElement('script')
    script.id = 'google-maps-script'
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`
    script.async = true
    script.defer = true
    script.onload = () => resolve(window.google)
    script.onerror = () => reject(new Error('Unable to load Google Maps script.'))
    document.head.appendChild(script)
  })

const formatDateTime = (date, time) => {
  if (!date || !time) {
    return ''
  }

  return new Date(`${date}T${time}`).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const mapAppointmentRow = (row) => ({
  id: row.id,
  clinicName: row.clinic_name || '',
  doctorName: row.doctor_name || '',
  appointmentDate: row.appointment_date || '',
  appointmentTime: row.appointment_time || '',
  location: row.location || '',
  consultationType: row.consultation_type || 'In-person',
  notes: row.notes || '',
  createdAt: row.created_at || null
})

const Consultancy = () => {
  const { user } = useAuth()
  const { profile } = useUser()

  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])

  const [appointments, setAppointments] = useState([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [locationState, setLocationState] = useState({
    ...DEFAULT_LOCATION,
    loading: false,
    error: '',
    permissionState: 'prompt'
  })
  const [locationPermissionModalOpen, setLocationPermissionModalOpen] = useState(true)
  const [mapReady, setMapReady] = useState(false)
  const [mapError, setMapError] = useState('')
  const [clinicSuggestions, setClinicSuggestions] = useState([])
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    location: DEFAULT_LOCATION.city
  }))

  const nearbySearchUrl = useMemo(() => {
    const { latitude, longitude } = locationState
    return `https://www.google.com/maps/search/ayurveda+clinics/@${latitude},${longitude},13z`
  }, [locationState.latitude, locationState.longitude])

  const loadAppointments = async () => {
    if (!supabase || !user?.id) {
      setAppointments([])
      return
    }

    setAppointmentsLoading(true)

    try {
      const { data, error } = await supabase
        .from(CONSULTATION_TABLE)
        .select('*')
        .eq('user_id', user.id)
        .order('appointment_date', { ascending: true })
        .order('appointment_time', { ascending: true })

      if (error) {
        throw error
      }

      setAppointments((data || []).map(mapAppointmentRow))
    } catch (error) {
      console.error('Error loading consultations:', error)
      toast.error(error.message || 'Unable to load consultation appointments.')
      setAppointments([])
    } finally {
      setAppointmentsLoading(false)
    }
  }

  useEffect(() => {
    loadAppointments()
  }, [user?.id])

  useEffect(() => {
    let isMounted = true

    const syncPermissionState = async () => {
      if (!navigator.permissions?.query) {
        return
      }

      try {
        const status = await navigator.permissions.query({ name: 'geolocation' })

        if (!isMounted) {
          return
        }

        setLocationState((prev) => ({
          ...prev,
          permissionState: status.state
        }))

        status.onchange = () => {
          if (!isMounted) {
            return
          }

          setLocationState((prev) => ({
            ...prev,
            permissionState: status.state
          }))
        }
      } catch (_error) {
      }
    }

    syncPermissionState()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      location: prev.location || DEFAULT_LOCATION.city
    }))
  }, [])

  useEffect(() => {
    let isMounted = true

    const setupMap = async () => {
      if (!GOOGLE_MAPS_API_KEY || !mapRef.current) {
        setMapReady(false)
        if (!GOOGLE_MAPS_API_KEY) {
          setMapError('Google Maps API key is missing, so live nearby clinic suggestions are unavailable.')
        }
        return
      }

      try {
        setMapError('')
        const google = await loadGoogleMapsScript(GOOGLE_MAPS_API_KEY)

        if (!isMounted || !mapRef.current) {
          return
        }

        const center = {
          lat: locationState.latitude,
          lng: locationState.longitude
        }

        const map = new google.maps.Map(mapRef.current, {
          center,
          zoom: 13,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false
        })

        mapInstanceRef.current = map
        setMapReady(true)
      } catch (error) {
        console.error('Error setting up Google Map:', error)
        setMapReady(false)
        setMapError(error.message || 'Unable to initialize Google Maps right now.')
      }
    }

    setupMap()

    return () => {
      isMounted = false
    }
  }, [locationState.latitude, locationState.longitude])

  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current || !window.google?.maps?.places) {
      setClinicSuggestions([])
      return
    }

    const google = window.google
    const service = new google.maps.places.PlacesService(mapInstanceRef.current)
    const center = new google.maps.LatLng(locationState.latitude, locationState.longitude)

    setSuggestionsLoading(true)

    service.nearbySearch(
      {
        location: center,
        radius: 12000,
        keyword: 'ayurveda clinic'
      },
      (results, status) => {
        setSuggestionsLoading(false)

        markersRef.current.forEach((marker) => marker.setMap(null))
        markersRef.current = []

        if (status !== google.maps.places.PlacesServiceStatus.OK || !results?.length) {
          setClinicSuggestions([])
          return
        }

        const mappedSuggestions = results
          .filter((place) => place.geometry?.location)
          .map((place) => {
            const placeLocation = place.geometry.location
            const distanceMeters = google.maps.geometry?.spherical
              ? google.maps.geometry.spherical.computeDistanceBetween(center, placeLocation)
              : null

            return {
              id: place.place_id,
              name: place.name || 'Ayurveda Clinic',
              address: place.vicinity || place.formatted_address || 'Address not available',
              rating: place.rating || null,
              totalRatings: place.user_ratings_total || null,
              location: {
                lat: placeLocation.lat(),
                lng: placeLocation.lng()
              },
              distanceKm: distanceMeters ? distanceMeters / 1000 : null
            }
          })
          .sort((left, right) => {
            const leftDistance = left.distanceKm ?? Number.MAX_SAFE_INTEGER
            const rightDistance = right.distanceKm ?? Number.MAX_SAFE_INTEGER
            return leftDistance - rightDistance
          })
          .slice(0, 5)

        mappedSuggestions.forEach((clinic, index) => {
          const marker = new google.maps.Marker({
            position: clinic.location,
            map: mapInstanceRef.current,
            title: clinic.name,
            label: String(index + 1)
          })
          markersRef.current.push(marker)
        })

        setClinicSuggestions(mappedSuggestions)
      }
    )
  }, [mapReady, locationState.latitude, locationState.longitude])

  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationState((prev) => ({
        ...prev,
        error: 'Live location is unavailable in this browser. Showing clinics near the default city.',
        permissionState: 'denied'
      }))
      setLocationPermissionModalOpen(false)
      return
    }

    setLocationState((prev) => ({ ...prev, loading: true }))

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          city: 'Your area',
          loading: false,
          error: '',
          permissionState: 'granted'
        })
        setForm((prev) => ({
          ...prev,
          location: prev.location === DEFAULT_LOCATION.city ? 'Your area' : prev.location
        }))
        setLocationPermissionModalOpen(false)
      },
      () => {
        setLocationState((prev) => ({
          ...prev,
          loading: false,
          error:
            'Location access is blocked right now. Showing clinics near the default city. Enable location for this site in your browser settings, then try again.',
          permissionState: 'denied'
        }))
        setLocationPermissionModalOpen(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 300000
      }
    )
  }

  const handleLocationPermissionSkip = () => {
    setLocationState((prev) => ({
      ...prev,
      error: 'Using the default city until you allow location access.',
      permissionState: prev.permissionState === 'granted' ? 'granted' : 'prompt'
    }))
    setLocationPermissionModalOpen(false)
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value
    }))
  }

  const sendEmailNotification = async (appointment) => {
    if (!CONSULTATION_EMAIL_ENDPOINT) {
      return {
        sent: false,
        skipped: true
      }
    }

    const response = await fetch(CONSULTATION_EMAIL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        user: {
          id: user?.id,
          name: profile.name || user?.name || '',
          email: profile.email || user?.email || ''
        },
        appointment
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(errorText || 'Unable to send email notification.')
    }

    return {
      sent: true,
      skipped: false
    }
  }

  const handleSaveAppointment = async (event) => {
    event.preventDefault()

    if (!user?.id || !supabase) {
      toast.error('You must be logged in to save a consultation.')
      return
    }

    if (!form.clinicName || !form.appointmentDate || !form.appointmentTime || !form.location) {
      toast.error('Please fill clinic name, date, time, and location.')
      return
    }

    setSaving(true)

    try {
      const payload = {
        user_id: user.id,
        clinic_name: form.clinicName.trim(),
        doctor_name: form.doctorName.trim(),
        appointment_date: form.appointmentDate,
        appointment_time: form.appointmentTime,
        location: form.location.trim(),
        consultation_type: form.consultationType,
        notes: form.notes.trim(),
        email: profile.email || user.email || null
      }

      const { data, error } = await supabase
        .from(CONSULTATION_TABLE)
        .insert(payload)
        .select('*')
        .single()

      if (error) {
        throw error
      }

      const mappedAppointment = mapAppointmentRow(data)
      setAppointments((prev) =>
        [...prev, mappedAppointment].sort((left, right) => {
          const leftValue = `${left.appointmentDate}T${left.appointmentTime}`
          const rightValue = `${right.appointmentDate}T${right.appointmentTime}`
          return leftValue.localeCompare(rightValue)
        })
      )

      const emailResult = await sendEmailNotification({
        ...mappedAppointment,
        email: profile.email || user.email || ''
      })

      if (emailResult.sent) {
        toast.success('Consultation saved and email notification sent.')
      } else if (emailResult.skipped) {
        toast.success('Consultation saved. Configure VITE_CONSULTATION_EMAIL_ENDPOINT to send email notifications.')
      }

      setForm({
        ...INITIAL_FORM,
        location: locationState.city || DEFAULT_LOCATION.city
      })
    } catch (error) {
      console.error('Error saving consultation:', error)
      toast.error(error.message || 'Unable to save consultation right now.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto min-w-0">
      {locationPermissionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.243-4.243a8 8 0 1111.313 0z"
                  />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-gray-900">Use your location?</div>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Allow location access to find Ayurveda clinics near you and sort recommendations by the nearest option first.
                </p>
                <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs leading-5 text-gray-500">
                  Your location is used only to center the map and improve clinic suggestions on this page.
                </div>
                {locationState.permissionState === 'denied' && (
                  <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    Browser location permission is currently blocked. Re-enable it from your browser site settings, then click the button below again.
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={handleLocationPermissionSkip}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:w-auto"
              >
                Not now
              </button>
              <button
                type="button"
                onClick={requestUserLocation}
                className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 sm:w-auto"
              >
                {locationState.permissionState === 'denied' ? 'Retry location access' : 'Access location'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8 rounded-[2rem] border border-emerald-100 bg-gradient-to-br from-white via-emerald-50 to-amber-50 p-8 shadow-lg shadow-emerald-100/70 min-w-0">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl min-w-0">
            <p className="inline-flex rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
              Consultancy
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 break-words">
              Plan and track your Ayurvedic consultations in one place
            </h1>
            <p className="mt-3 text-base text-gray-600">
              Explore nearby Ayurveda clinics, save appointment details with time and location, and send a confirmation email when your notification endpoint is configured.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="rounded-2xl border border-white bg-white/85 p-4 shadow-sm min-w-0">
              <div className="text-xs uppercase tracking-wide text-gray-500">Logged in as</div>
              <div className="mt-2 text-lg font-semibold text-gray-900 break-words">
                {profile.name || user?.name || 'User'}
              </div>
            </div>
            <div className="rounded-2xl border border-white bg-white/85 p-4 shadow-sm min-w-0">
              <div className="text-xs uppercase tracking-wide text-gray-500">Notification Email</div>
              <div className="mt-2 text-lg font-semibold text-gray-900 break-words">
                {profile.email || user?.email || 'Not available'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-8 min-w-0">
        <div className="space-y-8 min-w-0">
          <section className="bg-white rounded-[2rem] shadow-md border border-gray-100 overflow-hidden min-w-0">
            <div className="p-6 border-b border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-2xl font-semibold text-gray-900">Nearby Ayurveda Clinics</h2>
                  <p className="text-gray-600 text-sm mt-1 break-words">
                    {locationState.loading
                      ? 'Detecting your location...'
                      : `Showing Ayurveda clinics near ${locationState.city || DEFAULT_LOCATION.city}.`}
                  </p>
                </div>
                <a
                  href={nearbySearchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Open in Maps
                </a>
              </div>
              {locationState.error && <p className="mt-3 text-sm text-amber-700">{locationState.error}</p>}
              {locationState.permissionState === 'denied' && (
                <div className="mt-3 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setLocationPermissionModalOpen(true)}
                    className="rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50"
                  >
                    Enable location access
                  </button>
                </div>
              )}
            </div>

            <div className="aspect-[16/10] min-h-[360px] w-full bg-gray-100">
              <div ref={mapRef} className="h-full w-full" />
            </div>

            {mapError && (
              <div className="border-t border-gray-100 bg-red-50 p-6">
                <div className="rounded-2xl border border-red-200 bg-white p-4 text-sm text-red-700">
                  {mapError}
                </div>
              </div>
            )}

            {!mapError && clinicSuggestions.length > 0 && (
              <div className="border-t border-gray-100 bg-gray-50 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Nearest Suggestions</h3>
                    <p className="text-sm text-gray-600">Live Google Maps results, ranked nearest first.</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-100">
                    Nearest first
                  </span>
                </div>

                {suggestionsLoading ? (
                  <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-gray-500">
                    Searching live Ayurveda clinics near you...
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
                    {clinicSuggestions.map((clinic, index) => (
                      <div key={clinic.id} className="rounded-2xl border border-gray-200 bg-white p-4 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                                {index + 1}
                              </span>
                              <h4 className="font-semibold text-gray-900 break-words">{clinic.name}</h4>
                            </div>
                            <p className="text-sm text-gray-600 break-words">{clinic.address}</p>
                          </div>
                          {clinic.distanceKm !== null && (
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-100">
                              {clinic.distanceKm.toFixed(1)} km
                            </span>
                          )}
                        </div>

                        <div className="mt-4 space-y-2 text-sm text-gray-600 min-w-0">
                          {clinic.rating && (
                            <p>
                              <span className="font-medium text-gray-900">Rating:</span> {clinic.rating.toFixed(1)}
                              {clinic.totalRatings ? ` (${clinic.totalRatings} reviews)` : ''}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                clinicName: clinic.name,
                                location: clinic.address
                              }))
                            }
                            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                          >
                            Use this clinic
                          </button>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${clinic.name} ${clinic.address}`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                          >
                            View directions
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="bg-white rounded-[2rem] shadow-md border border-gray-100 p-6 min-w-0">
            <div className="mb-5">
              <h2 className="text-2xl font-semibold text-gray-900">Upcoming Consultation Details</h2>
              <p className="text-gray-600 text-sm mt-1">
                Add the clinic, date, time, and location of your visit. A confirmation email can be sent after saving.
              </p>
            </div>

            <form onSubmit={handleSaveAppointment} className="space-y-5 min-w-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
                <label className="block min-w-0">
                  <span className="block text-sm font-medium text-gray-700 mb-2">Clinic Name</span>
                  <input
                    type="text"
                    value={form.clinicName}
                    onChange={(event) => handleChange('clinicName', event.target.value)}
                    className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-100"
                    placeholder="Ayurveda Wellness Clinic"
                  />
                </label>

                <label className="block min-w-0">
                  <span className="block text-sm font-medium text-gray-700 mb-2">Doctor Name</span>
                  <input
                    type="text"
                    value={form.doctorName}
                    onChange={(event) => handleChange('doctorName', event.target.value)}
                    className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-100"
                    placeholder="Dr. Sharma"
                  />
                </label>

                <label className="block min-w-0">
                  <span className="block text-sm font-medium text-gray-700 mb-2">Appointment Date</span>
                  <input
                    type="date"
                    value={form.appointmentDate}
                    onChange={(event) => handleChange('appointmentDate', event.target.value)}
                    className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-100"
                  />
                </label>

                <label className="block min-w-0">
                  <span className="block text-sm font-medium text-gray-700 mb-2">Appointment Time</span>
                  <input
                    type="time"
                    value={form.appointmentTime}
                    onChange={(event) => handleChange('appointmentTime', event.target.value)}
                    className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-100"
                  />
                </label>

                <label className="block min-w-0">
                  <span className="block text-sm font-medium text-gray-700 mb-2">Location</span>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(event) => handleChange('location', event.target.value)}
                    className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-100"
                    placeholder="Clinic address or area"
                  />
                </label>

                <label className="block min-w-0">
                  <span className="block text-sm font-medium text-gray-700 mb-2">Consultation Type</span>
                  <select
                    value={form.consultationType}
                    onChange={(event) => handleChange('consultationType', event.target.value)}
                    className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-100"
                  >
                    <option>In-person</option>
                    <option>Video Call</option>
                    <option>Phone Call</option>
                    <option>Follow-up</option>
                  </select>
                </label>
              </div>

              <label className="block min-w-0">
                <span className="block text-sm font-medium text-gray-700 mb-2">Consultation Notes</span>
                <textarea
                  value={form.notes}
                  onChange={(event) => handleChange('notes', event.target.value)}
                  rows={4}
                  className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-100 resize-y"
                  placeholder="Symptoms, purpose of visit, or any reminders"
                />
              </label>

              <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800">
                Confirmation emails are sent only if `VITE_CONSULTATION_EMAIL_ENDPOINT` is configured to a working backend or Supabase Edge Function.
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-2xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? 'Saving appointment...' : 'Save Consultation'}
                </button>
              </div>
            </form>
          </section>
        </div>

        <div className="space-y-8 min-w-0">
          <section className="bg-white rounded-[2rem] shadow-md border border-gray-100 p-6 min-w-0">
            <div className="mb-5">
              <h2 className="text-2xl font-semibold text-gray-900">Saved Appointments</h2>
              <p className="text-gray-600 text-sm mt-1">Your upcoming and past consultancy records appear here.</p>
            </div>

            {appointmentsLoading ? (
              <div className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500">
                Loading appointments...
              </div>
            ) : appointments.length > 0 ? (
              <div className="space-y-4 max-h-[72vh] overflow-y-auto pr-1 min-w-0">
                {appointments.map((appointment) => (
                  <article key={appointment.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-5 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 break-words">
                          {appointment.clinicName || 'Unnamed Clinic'}
                        </h3>
                        <p className="text-sm text-gray-600 break-words">
                          {appointment.doctorName ? `${appointment.doctorName} | ` : ''}
                          {appointment.consultationType}
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-100">
                        {formatDateTime(appointment.appointmentDate, appointment.appointmentTime)}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-sm text-gray-600 min-w-0">
                      <p className="break-words">
                        <span className="font-medium text-gray-900">Location:</span> {appointment.location || 'Not added'}
                      </p>
                      {appointment.notes && (
                        <p className="break-words">
                          <span className="font-medium text-gray-900">Notes:</span> {appointment.notes}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500">
                No consultations added yet. Save your first appointment from the form.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default Consultancy
