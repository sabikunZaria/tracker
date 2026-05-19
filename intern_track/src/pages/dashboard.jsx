import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/Authcontext.jsx'
import { useNavigate } from 'react-router-dom'

function StatCard({ label, value, color }) {
  const colors = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    red: 'text-red-600',
    yellow: 'text-yellow-600',
  }
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className={`text-3xl font-bold ${colors[color]}`}>{value}</p>
    </div>
  )
}

function StatusRow({ label, count, total, color }) {
  const percent = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-gray-600 w-24">{label}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div
          className={`${color} h-2 rounded-full transition-all`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-sm text-gray-500 w-8 text-right">{count}</span>
    </div>
  )
}

function Dashboard() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    total: 0,
    applied: 0,
    shortlisted: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
  })
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    const { data, error } = await supabase
      .from('applications')
      .select('status')
      .eq('user_id', user.id)

    if (error) {
      console.log('Supabase error:', error)
      setLoading(false)
      return
    }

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
    if (user) {
      fetchStats()
    }
  }, [user])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const responseRate = stats.total > 0
    ? Math.round(((stats.shortlisted + stats.interview + stats.offer) / stats.total) * 100)
    : 0

  const rejectionRate = stats.total > 0
    ? Math.round((stats.rejected / stats.total) * 100)
    : 0

  if (authLoading || loading) return (
    <div className="min-h-screen flex items-center justify-center text-gray-500">
      Loading...
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">

      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <h1 className="text-lg font-bold text-blue-600">InternTrack</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{user.email}</span>
          <button onClick={handleLogout} className="text-sm text-red-500 hover:underline">
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
            <p className="text-gray-500 text-sm mt-1">Track your internship journey</p>
          </div>
          <button
            onClick={() => navigate('/applications/new')}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
          >
            + Add Application
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Applied" value={stats.total} color="blue" />
          <StatCard label="Response Rate" value={`${responseRate}%`} color="green" />
          <StatCard label="Rejection Rate" value={`${rejectionRate}%`} color="red" />
          <StatCard label="Offers" value={stats.offer} color="yellow" />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Applications by Status</h3>
          <div className="space-y-3">
            <StatusRow label="Applied" count={stats.applied} total={stats.total} color="bg-blue-400" />
            <StatusRow label="Shortlisted" count={stats.shortlisted} total={stats.total} color="bg-purple-400" />
            <StatusRow label="Interview" count={stats.interview} total={stats.total} color="bg-yellow-400" />
            <StatusRow label="Offer" count={stats.offer} total={stats.total} color="bg-green-400" />
            <StatusRow label="Rejected" count={stats.rejected} total={stats.total} color="bg-red-400" />
          </div>
        </div>

      </div>
    </div>
  )
}

export default Dashboard