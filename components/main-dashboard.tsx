"use client"

import type React from "react"
import { useState } from "react"
import {
  Shield,
  FileSpreadsheet,
  MapPin,
  LogOut,
  Menu,
  X,
  Settings,
  UserCog,
  Radio,
  GitBranch,
  Map,
  FileText,
  FolderKanban,
  Users,
  Database,
  Lock,
  History,
  HardDrive,
  ChevronRight,
  Home,
  Building2,
  Phone,
} from "lucide-react"
import type { User as AuthUser } from "@/lib/auth-types"
import AdminLoginModal from "./admin-login-modal"
import CDRAnalyzer from "./cdr-analyzer"
import GeoTool from "./geo-tool"
import SettingsPanel from "./settings-panel"
import TowerDumpAnalyzer from "./tower-dump-analyzer"
import RoadMapAnalyzer from "./road-map-analyzer"
import MutualConnectionAnalyzer from "./mutual-connection-analyzer"
import ReportGenerator from "./report-generator"
import CaseManagement from "./case-management"
import AdminDashboard from "./admin-dashboard"
import StationManagement from "./admin/station-management"
import UserAccessControl from "./admin/user-access-control"

interface MainDashboardProps {
  user: AuthUser
  onLogout: () => void
  onAdminSwitch: (adminUser: AuthUser) => void
}

type ToolId =
  | "dashboard"
  | "cdr"
  | "tower-dump"
  | "road-map"
  | "mutual-connection"
  | "geo"
  | "reports"
  | "cases"
  | "profile"
  | "settings"
  // Admin tools
  | "admin-dashboard"
  | "station-management"
  | "user-access"
  | "tool-config"
  | "data-mapping"
  | "system-logs"
  | "security"
  | "backup"

interface MenuItem {
  id: ToolId
  name: string
  icon: React.ElementType
  description?: string
}

export default function MainDashboard({ user, onLogout, onAdminSwitch }: MainDashboardProps) {
  const [activeTool, setActiveTool] = useState<ToolId>("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showAdminModal, setShowAdminModal] = useState(false)

  const isAdmin = user.role === "admin"

  // Police Station User Menu
  const policeStationMenu: MenuItem[] = [
    { id: "dashboard", name: "Dashboard Overview", icon: Home },
    { id: "cdr", name: "RTF CDR Analyzer", icon: FileSpreadsheet, description: "Analyze Call Detail Records" },
    { id: "tower-dump", name: "RTF Tower Dump Analyzer", icon: Radio, description: "Process BTS tower data" },
    { id: "road-map", name: "RTF Road Map Analyzer", icon: Map, description: "Movement visualization" },
    { id: "mutual-connection", name: "RTF Mutual Connection", icon: GitBranch, description: "Find mutual contacts" },
    { id: "geo", name: "GEO Intelligence", icon: MapPin, description: "Location finder" },
    { id: "reports", name: "Report Generate", icon: FileText, description: "Generate reports" },
    { id: "cases", name: "Case Management", icon: FolderKanban, description: "Manage investigation cases" },
    { id: "profile", name: "Profile", icon: Building2 },
    { id: "settings", name: "Settings", icon: Settings },
  ]

  // Admin Menu
  const adminMenu: MenuItem[] = [
    { id: "admin-dashboard", name: "Admin Dashboard", icon: Home },
    { id: "station-management", name: "Police Station Management", icon: Building2 },
    { id: "user-access", name: "User Access Control", icon: Users },
    { id: "tool-config", name: "Tool Configuration", icon: Settings },
    { id: "data-mapping", name: "Data Mapping Rules", icon: Database },
    { id: "system-logs", name: "System Logs", icon: History },
    { id: "security", name: "Security Settings", icon: Lock },
    { id: "backup", name: "Backup & Restore", icon: HardDrive },
  ]

  const currentMenu = isAdmin ? adminMenu : policeStationMenu

  const handleAdminLogin = (adminUser: AuthUser) => {
    onAdminSwitch(adminUser)
    setActiveTool("admin-dashboard")
    setShowAdminModal(false)
  }

  const renderContent = () => {
    switch (activeTool) {
      case "dashboard":
        return (
          <DashboardHome user={user} onSelectTool={setActiveTool} onOpenAdminPanel={() => setShowAdminModal(true)} />
        )
      case "cdr":
        return <CDRAnalyzer />
      case "tower-dump":
        return <TowerDumpAnalyzer />
      case "road-map":
        return <RoadMapAnalyzer />
      case "mutual-connection":
        return <MutualConnectionAnalyzer />
      case "geo":
        return <GeoTool />
      case "reports":
        return <ReportGenerator />
      case "cases":
        return <CaseManagement />
      case "settings":
        return <SettingsPanel />
      case "profile":
        return <ProfilePage user={user} />
      // Admin pages
      case "admin-dashboard":
        return <AdminDashboard />
      case "station-management":
        return (
          <div className="p-6 max-w-7xl mx-auto">
            <StationManagement />
          </div>
        )
      case "user-access":
        return (
          <div className="p-6 max-w-7xl mx-auto">
            <UserAccessControl />
          </div>
        )
      case "tool-config":
      case "data-mapping":
      case "system-logs":
      case "security":
      case "backup":
        return <AdminPlaceholder title={currentMenu.find((m) => m.id === activeTool)?.name || "Admin"} />
      default:
        return (
          <DashboardHome user={user} onSelectTool={setActiveTool} onOpenAdminPanel={() => setShowAdminModal(true)} />
        )
    }
  }

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-sidebar text-sidebar-foreground shadow-xl transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-20"
        } hidden md:flex flex-col`}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                isAdmin ? "bg-amber-500" : "bg-emerald-500"
              }`}
            >
              <Shield className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-sm">RTF Forensics</h1>
                <p className="text-xs text-sidebar-foreground/60">{isAdmin ? "Admin Panel" : "Suite"}</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-sidebar-accent transition"
          >
            <ChevronRight className={`w-4 h-4 transition-transform ${sidebarOpen ? "rotate-180" : ""}`} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {currentMenu.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTool(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition group ${
                  activeTool === item.id
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "hover:bg-sidebar-accent/50 text-sidebar-foreground/80"
                }`}
                title={!sidebarOpen ? item.name : undefined}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span className="truncate">{item.name}</span>}
              </button>
            ))}
          </div>
        </nav>

        {/* User Info */}
        <div className="p-3 border-t border-sidebar-border">
          <div className={`flex items-center ${sidebarOpen ? "gap-3" : "justify-center"}`}>
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                isAdmin ? "bg-amber-500" : "bg-emerald-500"
              }`}
            >
              {user.username.charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.username}</p>
                <p className="text-xs text-sidebar-foreground/60">{isAdmin ? "Administrator" : "Police Station"}</p>
              </div>
            )}
          </div>
          <button
            onClick={onLogout}
            className={`mt-3 w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-sidebar-accent/50 transition text-sidebar-foreground/70 ${
              !sidebarOpen ? "justify-center" : ""
            }`}
          >
            <LogOut className="w-4 h-4" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-sidebar text-sidebar-foreground z-30 flex items-center justify-between px-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              isAdmin ? "bg-amber-500" : "bg-emerald-500"
            }`}
          >
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-bold">RTF Forensics</h1>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-sidebar-accent/50"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-sidebar/95 pt-16">
          <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
            {currentMenu.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTool(item.id)
                  setMobileMenuOpen(false)
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                  activeTool === item.id
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "hover:bg-sidebar-accent/50"
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </button>
            ))}
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-sidebar-accent/50 text-sidebar-foreground/70 mt-4 border-t border-sidebar-border pt-4"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? "md:ml-64" : "md:ml-20"} pt-16 md:pt-0`}>
        <div className="min-h-screen">{renderContent()}</div>
      </main>

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        onAdminLogin={handleAdminLogin}
      />
    </div>
  )
}

// Dashboard Home Component
function DashboardHome({
  user,
  onSelectTool,
  onOpenAdminPanel,
}: {
  user: AuthUser
  onSelectTool: (tool: ToolId) => void
  onOpenAdminPanel: () => void
}) {
  const tools = [
    {
      id: "cdr" as const,
      name: "RTF CDR Analyzer",
      icon: FileSpreadsheet,
      description: "Analyze Call Detail Records",
      color: "from-blue-500 to-cyan-500",
    },
    {
      id: "tower-dump" as const,
      name: "RTF Tower Dump Analyzer",
      icon: Radio,
      description: "Process BTS and LAC tower dump data",
      color: "from-purple-500 to-pink-500",
    },
    {
      id: "road-map" as const,
      name: "RTF Road Map Analyzer",
      icon: Map,
      description: "Map and visualize movement data",
      color: "from-green-500 to-emerald-500",
    },
    {
      id: "mutual-connection" as const,
      name: "RTF Mutual Connection",
      icon: GitBranch,
      description: "Identify mutual communications",
      color: "from-orange-500 to-amber-500",
    },
    {
      id: "geo" as const,
      name: "GEO Intelligence",
      icon: MapPin,
      description: "Geolocation insights",
      color: "from-rose-500 to-red-500",
    },
    {
      id: "reports" as const,
      name: "Report Generate",
      icon: FileText,
      description: "Comprehensive reports",
      color: "from-indigo-500 to-violet-500",
    },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Developer Information Card */}
      <div className="mb-6 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-xl p-5 border border-emerald-500/30 shadow-lg">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-600" />
                <p className="text-base font-bold text-foreground">Contact: 01760502222</p>
              </div>
            </div>
          </div>
          <div className="px-4 py-2 bg-emerald-500/20 rounded-lg border border-emerald-500/40">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">System Developer</p>
          </div>
        </div>
      </div>

      {/* Welcome Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-foreground">Welcome, {user.stationName || user.username}</h2>
        <p className="text-muted-foreground mt-1">
          {user.role === "police_station"
            ? "Select a forensic analysis tool to begin your investigation"
            : "Administrator Dashboard"}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-card rounded-xl p-5 border border-border shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">CDR Analysis</p>
              <p className="text-xl font-bold text-card-foreground">Ready</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Radio className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tower Dump</p>
              <p className="text-xl font-bold text-card-foreground">Active</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <MapPin className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">GEO Tools</p>
              <p className="text-xl font-bold text-card-foreground">Online</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">System Status</p>
              <p className="text-xl font-bold text-emerald-500">Online</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tool Selection Grid */}
      <h3 className="text-lg font-semibold text-foreground mb-4">Forensic Analysis Tools</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => onSelectTool(tool.id)}
            className="bg-card rounded-xl p-5 border border-border shadow-sm hover:shadow-lg hover:border-primary/50 transition-all text-left group"
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 bg-gradient-to-br ${tool.color} rounded-xl flex items-center justify-center shadow-lg`}
              >
                <tool.icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-card-foreground group-hover:text-primary transition-all">
                  {tool.name}
                </h4>
                <p className="text-sm text-muted-foreground mt-1">{tool.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Admin Panel Access (for Police Station users) */}
      {user.role === "police_station" && (
        <div className="mt-8 bg-amber-500/10 rounded-xl p-6 border border-amber-500/30">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center">
                <UserCog className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Administrator Panel</h3>
                <p className="text-sm text-muted-foreground">Access system configuration and management tools</p>
              </div>
            </div>
            <button
              onClick={onOpenAdminPanel}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium transition-all flex items-center gap-2"
            >
              <Lock className="w-4 h-4" />
              Access Admin Panel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Profile Page Component
function ProfilePage({ user }: { user: AuthUser }) {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-foreground mb-6">Profile</h2>
      <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-xl font-semibold">{user.stationName || user.username}</h3>
            <p className="text-muted-foreground">{user.role === "admin" ? "Administrator" : "Police Station User"}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">User ID</p>
            <p className="font-medium">{user.id}</p>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">Role</p>
            <p className="font-medium capitalize">{user.role.replace("_", " ")}</p>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">Login Time</p>
            <p className="font-medium">{new Date(user.loginTime).toLocaleString()}</p>
          </div>
          {user.stationId && (
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Station ID</p>
              <p className="font-medium">{user.stationId}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Admin Placeholder Component
function AdminPlaceholder({ title }: { title: string }) {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold text-foreground mb-6">{title}</h2>
      <div className="bg-card rounded-xl p-12 border border-border text-center">
        <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Settings className="w-10 h-10 text-amber-500" />
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-muted-foreground">This admin panel section is under development.</p>
      </div>
    </div>
  )
}
