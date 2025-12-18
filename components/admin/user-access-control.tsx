"use client"

import { useState, useEffect } from "react"
import { UserPlus, Shield, Eye, Trash2, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import type { StationUser, Permission } from "@/lib/admin-types"

const allPermissions: { key: Permission; label: string; description: string }[] = [
  { key: "upload_data", label: "Upload Data", description: "Upload files and datasets" },
  { key: "view_analysis", label: "View Analysis", description: "Access analysis results" },
  { key: "export_reports", label: "Export Reports", description: "Download and export reports" },
  { key: "manage_cases", label: "Manage Cases", description: "Create and manage investigation cases" },
  { key: "delete_data", label: "Delete Data", description: "Remove uploaded files and data" },
  { key: "configure_tools", label: "Configure Tools", description: "Modify tool settings" },
]

export default function UserAccessControl() {
  const [users, setUsers] = useState<StationUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedUser, setSelectedUser] = useState<StationUser | null>(null)

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/users")
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users || [])
      }
    } catch (error) {
      console.error("[v0] Failed to fetch users:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleTogglePermission = async (userId: string, permission: Permission) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/permissions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permission }),
      })
      if (response.ok) {
        fetchUsers()
      }
    } catch (error) {
      console.error("[v0] Failed to update permissions:", error)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      })
      if (response.ok) {
        fetchUsers()
        setSelectedUser(null)
      }
    } catch (error) {
      console.error("[v0] Failed to delete user:", error)
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.stationName.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">User Access Control</h2>
          <p className="text-muted-foreground">Manage user roles and permissions</p>
        </div>
        <Button>
          <UserPlus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Users List and Permissions Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Users List */}
        <div className="lg:col-span-1 space-y-3">
          {isLoading ? (
            <div className="text-center py-12 text-muted-foreground">Loading users...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No users found</div>
          ) : (
            filteredUsers.map((user) => (
              <button
                key={user.id}
                onClick={() => setSelectedUser(user)}
                className={`w-full text-left p-4 rounded-lg border transition ${
                  selectedUser?.id === user.id
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/50"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                        user.isActive ? "bg-green-500" : "bg-muted-foreground"
                      }`}
                    >
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{user.username}</p>
                      <p className="text-xs text-muted-foreground">{user.stationName}</p>
                    </div>
                  </div>
                  <Badge variant={user.isActive ? "default" : "secondary"} className="text-xs">
                    {user.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs capitalize">
                    {user.role.replace("_", " ")}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{user.permissions.length} permissions</span>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Permissions Panel */}
        <div className="lg:col-span-2">
          {selectedUser ? (
            <div className="bg-card rounded-lg border border-border p-6 space-y-6">
              {/* User Header */}
              <div className="flex items-start justify-between pb-6 border-b border-border">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white font-bold text-2xl">
                    {selectedUser.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{selectedUser.username}</h3>
                    <p className="text-sm text-muted-foreground">{selectedUser.stationName}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="capitalize">
                        {selectedUser.role.replace("_", " ")}
                      </Badge>
                      {selectedUser.lastLogin && (
                        <span className="text-xs text-muted-foreground">
                          Last login: {new Date(selectedUser.lastLogin).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <Button variant="destructive" size="sm" onClick={() => handleDeleteUser(selectedUser.id)}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete User
                </Button>
              </div>

              {/* Permissions */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-5 h-5 text-primary" />
                  <h4 className="font-semibold text-foreground">Permissions</h4>
                </div>
                <div className="space-y-3">
                  {allPermissions.map((perm) => (
                    <div key={perm.key} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                      <Checkbox
                        id={perm.key}
                        checked={selectedUser.permissions.includes(perm.key)}
                        onCheckedChange={() => handleTogglePermission(selectedUser.id, perm.key)}
                      />
                      <label htmlFor={perm.key} className="flex-1 cursor-pointer">
                        <p className="font-medium text-sm text-foreground">{perm.label}</p>
                        <p className="text-xs text-muted-foreground">{perm.description}</p>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-lg border border-border p-12 text-center">
              <Eye className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">Select a user to view and manage permissions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
