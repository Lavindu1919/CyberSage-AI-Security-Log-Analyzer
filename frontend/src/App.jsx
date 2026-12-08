
import { useState } from 'react'
import {
  Routes,
  Route,
  NavLink,
  Outlet,
  useLocation
} from 'react-router'

import {
  Shield,
  LayoutDashboard,
  FileSearch,
  Bell,
  Siren,
  BrainCircuit,
  Settings,
  Search,
  Menu,
  X,
  Activity,
  ShieldAlert,
  ShieldCheck,
  Globe,
  ArrowUpRight,
  ArrowDownRight,
  Clock3,
  ChevronRight,
  LogOut,
  CircleHelp,
  Zap
} from 'lucide-react'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'

// -------------------- DEMO DATA --------------------

const activityData = [
  { time: '00:00', threats: 12, events: 45 },
  { time: '04:00', threats: 19, events: 65 },
  { time: '08:00', threats: 32, events: 88 },
  { time: '12:00', threats: 25, events: 72 },
  { time: '16:00', threats: 48, events: 110 },
  { time: '20:00', threats: 36, events: 95 },
  { time: '23:59', threats: 22, events: 68 }
]

const distributionData = [
  { name: 'Critical', value: 12, color: '#ef4444' },
  { name: 'High', value: 28, color: '#f97316' },
  { name: 'Medium', value: 35, color: '#eab308' },
  { name: 'Low', value: 25, color: '#22c55e' }
]

const alerts = [
  {
    id: 'ALT-001',
    title: 'Multiple failed login attempts',
    ip: '192.0.2.45',
    severity: 'Critical',
    time: '2 min ago',
    status: 'Investigating'
  },
  {
    id: 'ALT-002',
    title: 'Unusual login activity',
    ip: '198.51.100.23',
    severity: 'High',
    time: '8 min ago',
    status: 'Open'
  },
  {
    id: 'ALT-003',
    title: 'Abnormal network activity',
    ip: '203.0.113.12',
    severity: 'Medium',
    time: '15 min ago',
    status: 'Open'
  },
  {
    id: 'ALT-004',
    title: 'Repeated authentication failure',
    ip: '192.0.2.88',
    severity: 'Low',
    time: '25 min ago',
    status: 'Resolved'
  }
]

// -------------------- NAVIGATION --------------------

const navigation = [
  {
    label: 'MAIN',
    items: [
      { name: 'Dashboard', path: '/', icon: LayoutDashboard },
      { name: 'Log Analyzer', path: '/logs', icon: FileSearch },
      { name: 'Security Alerts', path: '/alerts', icon: Bell },
      { name: 'Incidents', path: '/incidents', icon: Siren }
    ]
  },
  {
    label: 'INTELLIGENCE',
    items: [
      { name: 'AI Assistant', path: '/assistant', icon: BrainCircuit },
      { name: 'Threat Intelligence', path: '/threat-intelligence', icon: Globe }
    ]
  },
  {
    label: 'SYSTEM',
    items: [
      { name: 'Settings', path: '/settings', icon: Settings }
    ]
  }
]

// -------------------- SIDEBAR --------------------

function Sidebar({ open, close }) {
  return (
    <>
      {open && (
        <div
          onClick={close}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 flex w-64 flex-col
        border-r border-slate-800 bg-[#0b1220]
        transition-transform duration-300
        lg:translate-x-0
        ${open ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex h-20 items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2">
              <Shield size={23} className="text-white" />
            </div>

            <div>
              <h1 className="text-lg font-bold text-white">
                Cyber<span className="text-blue-400">Sage</span>
              </h1>
              <p className="text-[10px] tracking-widest text-slate-500">
                SECURITY INTELLIGENCE
              </p>
            </div>
          </div>

          <button
            onClick={close}
            className="text-slate-400 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.label} className="mb-7">
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-slate-500">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/'}
                      onClick={close}
                      className={({ isActive }) => `
                        flex items-center gap-3 rounded-lg px-3 py-3
                        text-sm transition-all
                        ${isActive
                          ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                      `}
                    >
                      <Icon size={18} />
                      <span>{item.name}</span>

                      {item.name === 'Security Alerts' && (
                        <span className="ml-auto rounded-full bg-red-500/15 px-2 py-0.5 text-xs text-red-400">
                          12
                        </span>
                      )}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3 rounded-lg bg-slate-800/60 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600/20 text-sm font-bold text-blue-400">
              CS
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                Security Admin
              </p>
              <p className="text-xs text-slate-500">
                Administrator
              </p>
            </div>
            <LogOut size={17} className="text-slate-500" />
          </div>
        </div>
      </aside>
    </>
  )
}

// -------------------- TOP NAVBAR --------------------

function Topbar({ toggle }) {
  const location = useLocation()

  const current = navigation
    .flatMap(group => group.items)
    .find(item => item.path === location.pathname)

  const title = current?.name || 'Dashboard'

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-800 bg-[#0b1220]/95 px-4 backdrop-blur md:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={toggle}
          className="text-slate-400 hover:text-white lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-white">
            {title}
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">
            CyberSage / {title}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 md:flex">
          <Search size={16} className="text-slate-500" />
          <input
            placeholder="Search..."
            className="w-32 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
          <span className="text-xs text-slate-600">/</span>
        </div>

        <button
          aria-label="Notifications"
          className="relative rounded-lg border border-slate-700 p-2.5 text-slate-400 hover:bg-slate-800"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-blue-600/20 text-sm font-bold text-blue-400 sm:flex">
          SA
        </div>
      </div>
    </header>
  )
}

// -------------------- STAT CARD --------------------

function StatCard({ title, value, change, icon: Icon, color, positive }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#111b2e] p-5 transition hover:border-slate-600">
      <div className="flex items-center justify-between">
        <div className={`rounded-lg p-2.5 ${color}`}>
          <Icon size={21} />
        </div>

        <span className={`flex items-center gap-1 text-xs ${
          positive ? 'text-green-400' : 'text-red-400'
        }`}>
          {positive
            ? <ArrowDownRight size={15} />
            : <ArrowUpRight size={15} />
          }
          {change}
        </span>
      </div>

      <p className="mt-5 text-sm text-slate-400">{title}</p>

      <h3 className="mt-1 text-2xl font-bold text-white">
        {value}
      </h3>
    </div>
  )
}

// -------------------- DASHBOARD --------------------

function Dashboard() {
  const [period, setPeriod] = useState('24 Hours')

  return (
    <div className="space-y-6">

      {/* Welcome section */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Security Overview
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Monitor your security environment and detected threats.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
          <span className="text-xs font-medium text-green-400">
            Demo monitoring mode
          </span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Security Events"
          value="12,845"
          change="12.5%"
          icon={Activity}
          color="bg-blue-500/15 text-blue-400"
          positive={true}
        />

        <StatCard
          title="Threats Detected"
          value="284"
          change="8.2%"
          icon={ShieldAlert}
          color="bg-red-500/15 text-red-400"
          positive={false}
        />

        <StatCard
          title="Active Incidents"
          value="18"
          change="4.3%"
          icon={Siren}
          color="bg-orange-500/15 text-orange-400"
          positive={false}
        />

        <StatCard
          title="Protected Systems"
          value="24"
          change="2.1%"
          icon={ShieldCheck}
          color="bg-green-500/15 text-green-400"
          positive={true}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        <div className="rounded-xl border border-slate-800 bg-[#111b2e] p-5 xl:col-span-2">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">
                Threat Activity
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Security events and detected threats
              </p>
            </div>

            <select
              value={period}
              onChange={e => setPeriod(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300 outline-none"
            >
              <option>24 Hours</option>
              <option>7 Days</option>
              <option>30 Days</option>
            </select>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid stroke="#263449" strokeDasharray="3 3" />

                <XAxis
                  dataKey="time"
                  stroke="#64748b"
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  stroke="#64748b"
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    background: '#0b1220',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    color: '#fff'
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="events"
                  stroke="#3b82f6"
                  fill="url(#threatGradient)"
                  strokeWidth={2}
                />

                <Area
                  type="monotone"
                  dataKey="threats"
                  stroke="#f97316"
                  fill="transparent"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex gap-5 text-xs text-slate-400">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              Security Events
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              Threats
            </span>
          </div>
        </div>

        {/* Threat distribution */}
        <div className="rounded-xl border border-slate-800 bg-[#111b2e] p-5">
          <h3 className="font-semibold text-white">
            Threat Distribution
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Breakdown by severity
          </p>

          <div className="relative mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={83}
                  paddingAngle={4}
                  stroke="none"
                >
                  {distributionData.map(item => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: '#0b1220',
                    border: '1px solid #334155',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-white">100</span>
              <span className="text-xs text-slate-500">Threats</span>
            </div>
          </div>

          <div className="mt-3 space-y-3">
            {distributionData.map(item => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-400">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-medium text-white">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent alerts */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111b2e]">
        <div className="flex items-center justify-between border-b border-slate-800 p-5">
          <div>
            <h3 className="font-semibold text-white">
              Recent Security Alerts
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Latest detected security events (demo data)
            </p>
          </div>

          <NavLink
            to="/alerts"
            className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
          >
            View all <ChevronRight size={15} />
          </NavLink>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-900/60 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Alert</th>
                <th className="px-5 py-4">Source IP</th>
                <th className="px-5 py-4">Severity</th>
                <th className="px-5 py-4">Time</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {alerts.map(alert => (
                <tr key={alert.id} className="hover:bg-slate-800/40">
                  <td className="px-5 py-4">
                    <p className="font-medium text-white">
                      {alert.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {alert.id}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-400">
                    {alert.ip}
                  </td>

                  <td className="px-5 py-4">
                    <SeverityBadge severity={alert.severity} />
                  </td>

                  <td className="px-5 py-4 text-slate-400">
                    {alert.time}
                  </td>

                  <td className="px-5 py-4 text-slate-400">
                    {alert.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System status */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SystemStatus
          icon={BrainCircuit}
          title="ML Detection Engine"
          detail="Demo interface – model not connected"
          status="Pending integration"
        />

        <SystemStatus
          icon={Zap}
          title="AI Assistant"
          detail="Local Ollama integration planned"
          status="Pending integration"
        />
      </div>
    </div>
  )
}

// -------------------- REUSABLE COMPONENTS --------------------

function SeverityBadge({ severity }) {
  const styles = {
    Critical: 'bg-red-500/15 text-red-400',
    High: 'bg-orange-500/15 text-orange-400',
    Medium: 'bg-yellow-500/15 text-yellow-400',
    Low: 'bg-green-500/15 text-green-400'
  }

  return (
    <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${styles[severity]}`}>
      {severity}
    </span>
  )
}

function SystemStatus({ icon: Icon, title, detail, status }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-[#111b2e] p-4">
      <div className="rounded-lg bg-blue-500/15 p-3 text-blue-400">
        <Icon size={22} />
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="text-sm font-semibold text-white">{title}</h4>
        <p className="mt-1 text-xs text-slate-500">{detail}</p>
      </div>

      <span className="text-right text-[10px] text-yellow-400">
        {status}
      </span>
    </div>
  )
}

// -------------------- OTHER PAGES --------------------

function PlaceholderPage({ title, description, icon: Icon }) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#111b2e] p-8 text-center">
      <div className="rounded-2xl bg-blue-500/15 p-5 text-blue-400">
        <Icon size={36} />
      </div>

      <h2 className="mt-5 text-xl font-bold text-white">{title}</h2>

      <p className="mt-2 max-w-md text-sm text-slate-400">
        {description}
      </p>

      <span className="mt-5 rounded-full bg-yellow-500/10 px-4 py-2 text-xs text-yellow-400">
        Coming in upcoming development steps
      </span>
    </div>
  )
}

// -------------------- APPLICATION LAYOUT --------------------

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#080d18]">
      <Sidebar
        open={sidebarOpen}
        close={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-64">
        <Topbar toggle={() => setSidebarOpen(!sidebarOpen)} />

        <main className="p-4 md:p-8">
          <Outlet />
        </main>

        <footer className="border-t border-slate-800 px-8 py-5 text-center text-xs text-slate-600">
          CyberSage © 2026 · AI-Powered Security Intelligence Platform
          · Demo environment
        </footer>
      </div>
    </div>
  )
}

// -------------------- ROOT APPLICATION --------------------

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />

        <Route
          path="logs"
          element={
            <PlaceholderPage
              title="Log Analyzer"
              description="Upload, parse and analyze security logs."
              icon={FileSearch}
            />
          }
        />

        <Route
          path="alerts"
          element={
            <PlaceholderPage
              title="Security Alerts"
              description="Review suspicious activities and security alerts."
              icon={Bell}
            />
          }
        />

        <Route
          path="incidents"
          element={
            <PlaceholderPage
              title="Incident Management"
              description="Investigate, assign and track security incidents."
              icon={Siren}
            />
          }
        />

        <Route
          path="assistant"
          element={
            <PlaceholderPage
              title="AI Security Assistant"
              description="Get AI-powered explanations and security recommendations."
              icon={BrainCircuit}
            />
          }
        />

        <Route
          path="threat-intelligence"
          element={
            <PlaceholderPage
              title="Threat Intelligence"
              description="Investigate IP addresses and enrich security findings."
              icon={Globe}
            />
          }
        />

        <Route
          path="settings"
          element={
            <PlaceholderPage
              title="Settings"
              description="Manage application preferences and security settings."
              icon={Settings}
            />
          }
        />

        <Route
          path="*"
          element={
            <PlaceholderPage
              title="Page Not Found"
              description="The requested page does not exist."
              icon={CircleHelp}
            />
          }
        />
      </Route>
    </Routes>
  )
}
