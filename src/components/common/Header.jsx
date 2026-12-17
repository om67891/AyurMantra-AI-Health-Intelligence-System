import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { FiMenu, FiUser, FiChevronDown, FiLogOut, FiSettings } from 'react-icons/fi'
import { useUser } from '../../context/UserContext'

export default function Header({ setSidebarOpen }) {
  const { profile } = useUser()
  const { logout } = useAuth()
  const [open,setOpen] = useState(false)
  const menu = useRef(null)
  const toggle = useRef(null)
  useEffect(()=>{
    if (!open) return
    const outside = e => { if (!menu.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown',outside)
    return () => document.removeEventListener('pointerdown',outside)
  },[open])
  const signOut = async () => {
    if (!confirm('Sign out of AyurMantra?')) return
    try { await logout() } catch { toast.error('Sign-out failed. Try again.') }
  }
  return <header className="topbar">
    <button className="lg:hidden p-2" aria-label="Open menu" onClick={() => setSidebarOpen(true)}><FiMenu size={22}/></button>
    <img className="lg:hidden" width="153" src="/branding/ayurmantra.svg" alt="AyurMantra" />
    <time className="hidden lg:block">{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</time>
    <div ref={menu} className="relative"
      onBlur={e=>{if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)}}
      onKeyDown={e=>{if (e.key==='Escape') { setOpen(false); toggle.current.focus() }}}>
      <button ref={toggle} aria-label="Account menu" aria-expanded={open} aria-controls="account-links"
        className="flex gap-2 items-center" onClick={()=>setOpen(v=>!v)}>
        <span className="hidden sm:block truncate max-w-48">{profile.name}</span>
        <span className="rounded-full bg-emerald-50 p-3"><FiUser size={18}/></span><FiChevronDown/>
      </button>
      {open && <nav id="account-links" className="account-links" aria-label="Account">
        <Link onClick={()=>setOpen(false)} to="/profile"><FiUser/>My Profile</Link>
        <Link onClick={()=>setOpen(false)} to="/settings"><FiSettings/>Settings</Link>
        <button onClick={signOut}><FiLogOut/>Sign out</button>
      </nav>}
    </div>
  </header>
}
