import { createElement } from 'react'
import { NavLink } from 'react-router-dom'
import { FiGrid, FiFeather, FiCoffee, FiClock, FiMessageCircle, FiCalendar, FiSun, FiHeart, FiX } from 'react-icons/fi'

const links = [
  ['dashboard', 'Dashboard', FiGrid],
  ['questionnaire', 'Prakriti assessment', FiFeather],
  ['food-database', 'Food log', FiCoffee],
  ['track-history', 'Meal history', FiClock],
  ['diet-chart', 'Diet chart', FiCalendar],
  ['seasonal-tips', 'Seasonal tips', FiSun],
  ['chatbot', 'Health chat', FiMessageCircle],
  ['consultancy', 'Consultations', FiHeart],

]

export default function Sidebar({ isMobile, setSidebarOpen }) {
  const close = () => setSidebarOpen(false)
  return <aside className="rail">
    <div className="flex items-center justify-between">
      <img width="181" src="/branding/ayurmantra.svg" alt="AyurMantra" />
      {isMobile && <button onClick={close} aria-label="Close menu"><FiX size={22}/></button>}
    </div>
    <nav aria-label="Main">
      {links.map(([path,label,icon]) =>
        <NavLink key={path} to={'/'+path} onClick={close}>{createElement(icon,{size:19})}{label}</NavLink>
      )}
    </nav>
  </aside>
}
