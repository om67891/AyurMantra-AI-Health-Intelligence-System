import {useState} from 'react'
/**
 * Camera hook placeholder for future implementation
 * Currently returns mock data for demonstration
 */
const useCamera = () => {
  const [cameraState, setCameraState] = useState({
    hasPermission: false,
    isActive: false,
    isLoading: false,
    error: null,
    capturedImage: null
  })

  // Mock function to request camera permission
  const requestPermission = () => {
    setCameraState(prev => ({ ...prev, isLoading: true }))
    
    // Simulate permission request
    setTimeout(() => {
      setCameraState({
        hasPermission: true,
        isActive: false,
        isLoading: false,
        error: null,
        capturedImage: null
      })
    }, 1500)
  }

  // Mock function to capture image
  const captureImage = () => {
    if (!cameraState.hasPermission) {
      setCameraState(prev => ({
        ...prev,
        error: 'Camera permission required. Please grant permission first.'
      }))
      return Promise.reject('Permission required')
    }

    setCameraState(prev => ({ ...prev, isLoading: true, isActive: true }))

    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock captured image data
        const mockImage = {
          id: Date.now(),
          data: 'mock-image-data',
          timestamp: new Date().toISOString(),
          detectedFoods: ['Apple', 'Banana', 'Rice'] // Mock detection
        }

        setCameraState(prev => ({
          ...prev,
          isLoading: false,
          isActive: false,
          capturedImage: mockImage
        }))

        resolve(mockImage)
      }, 2000)
    })
  }

  // Mock function to analyze food from image
  const analyzeFoodFromImage = () => {
    setCameraState(prev => ({ ...prev, isLoading: true }))

    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock analysis results
        const analysis = {
          success: true,
          detectedItems: [
            { name: 'Apple', confidence: 0.92, calories: 52 },
            { name: 'Banana', confidence: 0.85, calories: 89 },
            { name: 'Rice', confidence: 0.78, calories: 130 }
          ],
          totalCalories: 271,
          message: 'Food items detected successfully'
        }

        setCameraState(prev => ({
          ...prev,
          isLoading: false
        }))

        resolve(analysis)
      }, 1500)
    })
  }

  const resetCamera = () => {
    setCameraState({
      hasPermission: false,
      isActive: false,
      isLoading: false,
      error: null,
      capturedImage: null
    })
  }

  return {
    ...cameraState,
    requestPermission,
    captureImage,
    analyzeFoodFromImage,
    resetCamera
  }
}

export default useCamera