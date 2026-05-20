import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/Authcontext.jsx'

const navItems = [
  { label: 'Dashboard', icon: 'ti-layout-dashboard', path: '/dashboard' },
  { label: 'Applications', icon: 'ti-list-check', path: '/applications' },
  { label: 'Analytics', icon: 'ti-chart-bar', path: '/analytics' },
]

const manageItems = [
  { label: 'Companies', icon: 'ti-building', path: '/companies' },
  { label: 'Resume Versions', icon: 'ti-file-cv', path: '/resumes' },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const initials = user?.email?.slice(0, 2).toUpperCase() || 'U'

  return (
    <div className="w-56 h-screen sticky top-0 flex flex-col bg-white border-r border-gray-100 px-3 py-5">

      {/* Logo */}
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center shrink-0">
          <i className="ti ti-briefcase text-white text-base"></i>
        </div>
        <span className="text-sm font-semibold text-gray-800">InternTrack</span>
      </div>

      {/* Main nav */}
      <p className="text-xs text-gray-400 px-2 mb-2 tracking-wider">Menu</p>
      {navItems.map(item => (
        <button
          key={item.path}
          onClick={() => navigate(item.path)}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-1 w-full text-left transition
            ${location.pathname === item.path
              ? 'bg-violet-50 text-violet-600 font-medium'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
            }`}
        >
          <i className={`ti ${item.icon} text-lg`}></i>
          {item.label}
        </button>
      ))}

      {/* Manage nav */}
      <p className="text-xs text-gray-400 px-2 mb-2 mt-5 tracking-wider">Manage</p>
      {manageItems.map(item => (
        <button
          key={item.path}
          onClick={() => navigate(item.path)}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-1 w-full text-left transition
            ${location.pathname === item.path
              ? 'bg-violet-50 text-violet-600 font-medium'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
            }`}
        >
          <i className={`ti ${item.icon} text-lg`}></i>
          {item.label}
        </button>
      ))}

      {/* User row */}
      <div className="mt-auto border-t border-gray-100 pt-4">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-xs font-semibold text-violet-600 shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition">
            <i className="ti ti-logout text-base"></i>
          </button>
        </div>
      </div>

    </div>
  )
}