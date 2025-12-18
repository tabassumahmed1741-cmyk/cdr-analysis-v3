"use client"

import { useState } from "react"
import { FolderKanban, Plus, Search, Filter, MoreVertical } from "lucide-react"

interface Case {
  id: string
  name: string
  status: "open" | "in_progress" | "closed"
  priority: "high" | "medium" | "low"
  createdAt: string
  assignee: string
}

export default function CaseManagement() {
  const [cases] = useState<Case[]>([])
  const [showNewCaseModal, setShowNewCaseModal] = useState(false)

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <FolderKanban className="w-7 h-7 text-teal-500" />
            Case Management
          </h2>
          <p className="text-muted-foreground mt-1">Manage investigation cases and track progress</p>
        </div>
        <button
          onClick={() => setShowNewCaseModal(true)}
          className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg font-medium transition flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          New Case
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search cases..."
            className="w-full pl-10 pr-4 py-2 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <button className="px-4 py-2 border border-input rounded-lg hover:bg-muted transition flex items-center gap-2">
          <Filter className="w-4 h-4" />
          Filter
        </button>
      </div>

      {/* Cases List */}
      {cases.length > 0 ? (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Case Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Priority</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Created</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Assignee</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((caseItem) => (
                <tr key={caseItem.id} className="border-t border-border hover:bg-muted/30">
                  <td className="px-4 py-3">{caseItem.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        caseItem.status === "open"
                          ? "bg-blue-500/10 text-blue-500"
                          : caseItem.status === "in_progress"
                            ? "bg-amber-500/10 text-amber-500"
                            : "bg-green-500/10 text-green-500"
                      }`}
                    >
                      {caseItem.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        caseItem.priority === "high"
                          ? "bg-red-500/10 text-red-500"
                          : caseItem.priority === "medium"
                            ? "bg-amber-500/10 text-amber-500"
                            : "bg-green-500/10 text-green-500"
                      }`}
                    >
                      {caseItem.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{caseItem.createdAt}</td>
                  <td className="px-4 py-3 text-sm">{caseItem.assignee}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="p-1 hover:bg-muted rounded">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <div className="w-16 h-16 bg-teal-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-8 h-8 text-teal-500" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Cases Yet</h3>
          <p className="text-muted-foreground mb-4">Create your first case to start managing investigations</p>
          <button
            onClick={() => setShowNewCaseModal(true)}
            className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg font-medium transition inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create First Case
          </button>
        </div>
      )}
    </div>
  )
}
