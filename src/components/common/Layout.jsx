import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
import Footer from './Footer'

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen workspace">
      {/* Desktop Sidebar - Fixed positioning */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:w-64 lg:flex-col">
        <Sidebar isMobile={false} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Mobile Sidebar */}
      <div
        inert={!sidebarOpen} onKeyDown={e => e.key === "Escape" && setSidebarOpen(false)} className={`fixed inset-y-0 left-0 z-50 w-64 transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } transition duration-300 ease-in-out lg:hidden`}
      >
        {sidebarOpen && <Sidebar isMobile={true} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />}
      </div>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Header - Fixed at top */}
        <div className="sticky top-0 z-30">
          <Header setSidebarOpen={setSidebarOpen} />
        </div>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl p-4 sm:p-7 lg:p-9">
            <Outlet />
            {/* Footer inside scrollable content */}
            <Footer />
          </div>
        </main>
      </div>
    </div>
  )
}

export default Layout