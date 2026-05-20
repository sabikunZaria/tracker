import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/Authcontext.jsx'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/layout/sidebar.jsx'

function StatCard({ label, value, sub, dotColor }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4">
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: dotColor }}></span>
        {label}
      </div>
      <p className="text-3xl font-medium text-gray-800">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{sub}</p>
    </div>
  )
}

function StatusRow({ label, count, total, color }) {
  const percent = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className="text-xs text-gray-500 w-20">{label}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
        <div
          className="h-1.5 rounded-full transition-all"
          style={{ width: `${percent}%`, background: color }}
        ></div>
      </div>
      <span className="text-xs text-gray-400 w-4 text-right">{count}</span>
    </div>
  )
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    total: 0, applied: 0, shortlisted: 0,
    interview: 0, offer: 0, rejected: 0
  })
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    const { data, error } = await supabase
      .from('applications')
      .select('status')
      .eq('user_id', user.id)

    if (error) { console.log(error); setLoading(false); return }

    const total = data.length
    const applied = data.filter(a => a.status === 'applied').length
    const shortlisted = data.filter(a => a.status === 'shortlisted').length
    const interview = data.filter(a => a.status === 'interview').length
    const offer = data.filter(a => a.status === 'offer').length
    const rejected = data.filter(a => a.status === 'rejected').length

    setStats({ total, applied, shortlisted, interview, offer, rejected })
    setLoading(false)
  }

  useEffect(() => {
    if (user) fetchStats()
  }, [user])

  const responseRate = stats.total > 0
    ? Math.round(((stats.shortlisted + stats.interview + stats.offer) / stats.total) * 100) : 0

  const rejectionRate = stats.total > 0
    ? Math.round((stats.rejected / stats.total) * 100) : 0

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  if (authLoading || loading) return (
    <div className="flex h-screen items-center justify-center text-sm text-gray-400">
      Loading...
    </div>
  )

  return (
    <div className="flex h-screen">
      <Sidebar />

      <div className="flex-1 bg-gray-50 overflow-y-auto p-7">

        {/* Header */}
        <div className="flex justify-between items-start mb-7">
          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              {greeting()}, {user?.email?.split('@')[0]} 👋
            </h1>
            <p className="text-sm text-gray-400 mt-1">Here's your internship journey so far</p>
          </div>
          <button
            onClick={() => navigate('/applications/new')}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            <i className="ti ti-plus"></i> Add application
          </button>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          <StatCard label="Total applied" value={stats.total} sub="Start tracking today" dotColor="#7C3AED" />
          <StatCard label="Response rate" value={`${responseRate}%`} sub="Shortlisted + interviews" dotColor="#1D9E75" />
          <StatCard label="Rejection rate" value={`${rejectionRate}%`} sub="Out of total applied" dotColor="#E24B4A" />
          <StatCard label="Offers" value={stats.offer} sub="Accepted or pending" dotColor="#EF9F27" />
        </div>

        {/* Bottom cards */}
        <div className="grid grid-cols-2 gap-3">

          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <p className="text-sm font-medium text-gray-700 mb-4">Applications by status</p>
            <StatusRow label="Applied" count={stats.applied} total={stats.total} color="#7C3AED" />
            <StatusRow label="Shortlisted" count={stats.shortlisted} total={stats.total} color="#6D28D9" />
            <StatusRow label="Interview" count={stats.interview} total={stats.total} color="#EF9F27" />
            <StatusRow label="Offer" count={stats.offer} total={stats.total} color="#16A34A" />
            <StatusRow label="Rejected" count={stats.rejected} total={stats.total} color="#E24B4A" />
          </div>

          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <p className="text-sm font-medium text-gray-700 mb-4">Recent applications</p>
            <div className="flex flex-col items-center justify-center h-40 gap-2">
              <i className="ti ti-inbox text-3xl text-gray-300"></i>
              <p className="text-sm text-gray-400">No applications yet</p>
              <p className="text-xs text-gray-300">Add your first one to get started</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}