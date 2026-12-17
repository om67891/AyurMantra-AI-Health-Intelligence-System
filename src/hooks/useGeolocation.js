import { useCallback, useState, useEffect } from 'react'

/**
 * Mock geolocation hook for seasonal detection
 * In a real app, this would use browser geolocation API
 * For now, it uses current month to determine Indian season
 */
const useGeolocation = () => {
  const [location, setLocation] = useState({
    latitude: null,
    longitude: null,
    region: 'India',
    season: 'grishma', // Default to summer
    city: 'Mumbai',
    loading: false,
    error: null
  })

  // Get current month (0-11) and map to Indian season
  const getSeasonFromMonth = (month) => {
    // Indian seasons based on Ayurvedic calendar
    switch(month) {
      case 0: // January
      case 1: // February
        return 'shishira' // Late Winter
      case 2: // March
      case 3: // April
        return 'vasanta' // Spring
      case 4: // May
      case 5: // June
        return 'grishma' // Summer
      case 6: // July
      case 7: // August
        return 'varsha' // Monsoon
      case 8: // September
      case 9: // October
        return 'sharad' // Autumn
      case 10: // November
      case 11: // December
        return 'hemanta' // Early Winter
      default:
        return 'grishma'
    }
  }

  // Get region based on mock coordinates
  const getRegionFromCoordinates = (lat, lng) => {
    // Mock region detection
    if (lat > 28 && lat < 30 && lng > 76 && lng < 78) return 'Delhi NCR'
    if (lat > 18 && lat < 20 && lng > 72 && lng < 74) return 'Mumbai'
    if (lat > 12 && lat < 14 && lng > 77 && lng < 79) return 'Bangalore'
    if (lat > 13 && lat < 14 && lng > 80 && lng < 81) return 'Chennai'
    if (lat > 22 && lat < 23 && lng > 88 && lng < 89) return 'Kolkata'
    return 'India'
  }

  // Mock function to get location
  const getLocation = useCallback(() => {
    setLocation(prev => ({ ...prev, loading: true }))

    // Simulate API call delay
    setTimeout(() => {
      try {
        const currentMonth = new Date().getMonth()
        const season = getSeasonFromMonth(currentMonth)
        
        // Mock coordinates for major Indian cities
        const mockCoordinates = [
          { lat: 19.0760, lng: 72.8777, city: 'Mumbai' }, // Mumbai
          { lat: 28.7041, lng: 77.1025, city: 'Delhi' }, // Delhi
          { lat: 12.9716, lng: 77.5946, city: 'Bangalore' }, // Bangalore
          { lat: 13.0827, lng: 80.2707, city: 'Chennai' }, // Chennai
          { lat: 22.5726, lng: 88.3639, city: 'Kolkata' } // Kolkata
        ]

        const randomLocation = mockCoordinates[Math.floor(Math.random() * mockCoordinates.length)]
        const region = getRegionFromCoordinates(randomLocation.lat, randomLocation.lng)

        setLocation({
          latitude: randomLocation.lat,
          longitude: randomLocation.lng,
          region,
          season,
          city: randomLocation.city,
          loading: false,
          error: null
        })
      } catch {
        setLocation(prev => ({
          ...prev,
          loading: false,
          error: 'Unable to retrieve location. Using default settings.'
        }))
      }
    }, 1000)
  }, [])

  // Get season name from season code
  const getSeasonName = (seasonCode) => {
    const seasons = {
      shishira: 'Shishira (Late Winter)',
      vasanta: 'Vasanta (Spring)',
      grishma: 'Grishma (Summer)',
      varsha: 'Varsha (Monsoon)',
      sharad: 'Sharad (Autumn)',
      hemanta: 'Hemanta (Early Winter)'
    }
    return seasons[seasonCode] || 'Current Season'
  }

  // Get season period
  const getSeasonPeriod = (seasonCode) => {
    const periods = {
      shishira: 'Mid-Jan to Mid-Mar',
      vasanta: 'Mid-Mar to Mid-May',
      grishma: 'Mid-May to Mid-Jul',
      varsha: 'Mid-Jul to Mid-Sep',
      sharad: 'Mid-Sep to Mid-Nov',
      hemanta: 'Mid-Nov to Mid-Jan'
    }
    return periods[seasonCode] || 'Current period'
  }

  // Get dominant dosha for season
  const getSeasonDosha = (seasonCode) => {
    const doshas = {
      shishira: 'Kapha',
      vasanta: 'Kapha',
      grishma: 'Pitta',
      varsha: 'Vata',
      sharad: 'Pitta',
      hemanta: 'Kapha'
    }
    return doshas[seasonCode] || 'Vata'
  }

  useEffect(() => {
    const timer = setTimeout(getLocation, 0)
    return () => clearTimeout(timer)
  }, [getLocation])

  return {
    ...location,
    getLocation,
    getSeasonName: () => getSeasonName(location.season),
    getSeasonPeriod: () => getSeasonPeriod(location.season),
    getSeasonDosha: () => getSeasonDosha(location.season)
  }
}

export default useGeolocation