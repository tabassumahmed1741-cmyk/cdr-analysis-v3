"use client"
import { Shield, Users, Building2, Database, Activity, Clock, AlertTriangle, CheckCircle } from "lucide-react"

export default function AdminDashboard() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
          <Shield className="w-7 h-7 text-amber-500" />
          Administrator Dashboard
        </h2>
        <p className="text-muted-foreground mt-1">System overview and management controls</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Police Stations</p>
              <p className="text-2xl font-bold">42</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Users</p>
              <p className="text-2xl font-bold">156</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Database className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Analyses</p>
              <p className="text-2xl font-bold">2,847</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">System Status</p>
              <p className="text-xl font-bold text-emerald-500">Online</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity & System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-muted-foreground" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {[
              { action: "CDR Analysis completed", station: "DMP - Gulshan", time: "2 minutes ago", type: "success" },
              { action: "New user login", station: "CMP - Kotwali", time: "15 minutes ago", type: "info" },
              { action: "Report generated", station: "DMP - Motijheel", time: "1 hour ago", type: "success" },
              { action: "Tower dump uploaded", station: "Gazipur - Tongi", time: "2 hours ago", type: "info" },
              { action: "System backup completed", station: "System", time: "6 hours ago", type: "success" },
            ].map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                {activity.type === "success" ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Activity className="w-5 h-5 text-blue-500" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.action}</p>
                  <p className="text-xs text-muted-foreground">{activity.station}</p>
                </div>
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* System Health */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-muted-foreground" />
            System Health
          </h3>
          <div className="space-y-4">
            {[
              { name: "API Server", status: "online", usage: 45 },
              { name: "Database", status: "online", usage: 62 },
              { name: "Storage", status: "online", usage: 38 },
              { name: "Geolocation API", status: "online", usage: 23 },
            ].map((service, index) => (
              <div key={index} className="p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{service.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      service.status === "online" ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                    }`}
                  >
                    {service.status}
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      service.usage < 50 ? "bg-green-500" : service.usage < 75 ? "bg-amber-500" : "bg-red-500"
                    }`}
                    style={{ width: `${service.usage}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{service.usage}% utilized</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="mt-6 bg-amber-500/10 rounded-xl p-4 border border-amber-500/30">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <div>
            <p className="font-medium text-foreground">System Maintenance Scheduled</p>
            <p className="text-sm text-muted-foreground">Scheduled maintenance window: Sunday 2:00 AM - 4:00 AM BDT</p>
          </div>
        </div>
      </div>
    </div>
  )
}
