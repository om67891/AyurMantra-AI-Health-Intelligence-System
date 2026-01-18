import React from 'react'
import DietChart from '../components/dashboard/DietChart'

const DietChartPage = () => {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Diet Chart & Planning</h1>
        <p className="text-gray-600 mt-2">Personalized Ayurvedic diet planning with customization options</p>
      </div>
      <DietChart />
    </div>
  )
}

export default DietChartPage