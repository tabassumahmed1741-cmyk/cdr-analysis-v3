"use client"

import { useState, useEffect } from "react"
import { Plus, Edit, Trash2, Building2, Search, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import type { PoliceStation } from "@/lib/admin-types"
import StationFormModal from "./station-form-modal"

export default function StationManagement() {
  const [stations, setStations] = useState<PoliceStation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [editingStation, setEditingStation] = useState<PoliceStation | null>(null)

  const fetchStations = async () => {
    try {
      const response = await fetch("/api/admin/stations")
      if (response.ok) {
        const data = await response.json()
        setStations(data.stations || [])
      }
    } catch (error) {
      console.error("[v0] Failed to fetch stations:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchStations()
  }, [])

  const handleAdd = () => {
    setEditingStation(null)
    setShowModal(true)
  }

  const handleEdit = (station: PoliceStation) => {
    setEditingStation(station)
    setShowModal(true)
  }

  const handleDelete = async (stationId: string) => {
    if (!confirm("Are you sure you want to delete this station?")) return

    try {
      const response = await fetch(`/api/admin/stations/${stationId}`, {
        method: "DELETE",
      })
      if (response.ok) {
        fetchStations()
      }
    } catch (error) {
      console.error("[v0] Failed to delete station:", error)
    }
  }

  const handleToggleStatus = async (station: PoliceStation) => {
    try {
      const response = await fetch(`/api/admin/stations/${station.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !station.isActive }),
      })
      if (response.ok) {
        fetchStations()
      }
    } catch (error) {
      console.error("[v0] Failed to update station status:", error)
    }
  }

  const filteredStations = stations.filter(
    (station) =>
      station.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      station.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      station.district.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Police Station Management</h2>
          <p className="text-muted-foreground">Manage police stations and their access</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="w-4 h-4 mr-2" />
          Add Station
        </Button>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search stations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline">
          <Filter className="w-4 h-4 mr-2" />
          Filters
        </Button>
      </div>

      {/* Stations Grid */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading stations...</div>
      ) : filteredStations.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No stations found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStations.map((station) => (
            <div key={station.id} className="bg-card rounded-lg border border-border p-5 space-y-4">
              {/* Station Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      station.isActive ? "bg-green-500/10" : "bg-muted"
                    }`}
                  >
                    <Building2 className={`w-5 h-5 ${station.isActive ? "text-green-500" : "text-muted-foreground"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">{station.name}</h3>
                    <p className="text-sm text-muted-foreground">Code: {station.code}</p>
                  </div>
                </div>
                <Badge variant={station.isActive ? "default" : "secondary"}>
                  {station.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>

              {/* Station Details */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">District:</span>
                  <span className="font-medium text-foreground">{station.district}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">State:</span>
                  <span className="font-medium text-foreground">{station.state}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone:</span>
                  <span className="font-medium text-foreground">{station.phone}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => handleEdit(station)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleStatus(station)}
                  className={station.isActive ? "text-amber-500" : "text-green-500"}
                >
                  {station.isActive ? "Deactivate" : "Activate"}
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDelete(station.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <StationFormModal
          station={editingStation}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false)
            fetchStations()
          }}
        />
      )}
    </div>
  )
}
