import { createElement } from 'react'
import { Link } from 'react-router-dom'
import { FiCoffee, FiCalendar, FiFeather, FiClock, FiChevronRight } from 'react-icons/fi'

export default function QuickActions() {
  return <section className="panel">
    <h2 className="mb-3">Quick actions</h2>
    {[['food-database','Log food',FiCoffee],['diet-chart','View diet chart',FiCalendar],
      ['track-history','Review meals',FiClock],['questionnaire','Prakriti assessment',FiFeather]]
      .map(([path,label,icon]) => <Link key={path} to={'/'+path}
        className="flex items-center gap-3 border-b border-gray-100 py-3 hover:text-green-700">
        {createElement(icon,{size:19})}{label}<FiChevronRight className="ml-auto"/>
      </Link>)}
    <p className="mt-4 text-sm text-gray-500">Meal scanning is unavailable. Use food search to add a meal.</p>
  </section>
}
