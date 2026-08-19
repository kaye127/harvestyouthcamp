"use client"

import * as React from "react"
import { toast } from "sonner"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { apiRequest } from "@/lib/fetcher"
import type { RoomDTO } from "@/lib/types"

export function RoomAssignSelect({
  camperId,
  currentRoomId,
  rooms,
  onChanged,
}: {
  camperId: string
  currentRoomId: string | null
  rooms: RoomDTO[]
  onChanged: () => void
}) {
  const [isSaving, setIsSaving] = React.useState(false)

  async function handleChange(value: string | null) {
    if (!value) return
    setIsSaving(true)
    try {
      await apiRequest(`/api/campers/${camperId}`, {
        method: "PATCH",
        body: JSON.stringify({ roomId: value === "unassigned" ? null : value }),
      })
      onChanged()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to assign room.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Select
      value={currentRoomId ?? "unassigned"}
      onValueChange={handleChange}
      disabled={isSaving}
    >
      <SelectTrigger className="w-44">
        <SelectValue placeholder="Assign to room" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="unassigned">Unassigned</SelectItem>
        {rooms.map((room) => (
          <SelectItem key={room._id} value={room._id}>
            {room.name} ({room.occupancy}/{room.capacity})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
