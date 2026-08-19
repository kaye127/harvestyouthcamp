"use client"

import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { apiRequest } from "@/lib/fetcher"
import { AGE_RANGE_OPTIONS, type RoomDTO } from "@/lib/types"

type RoomFormProps = {
  room?: RoomDTO
  onSaved: () => void
  trigger: React.ReactNode
}

export function RoomForm({ room, onSaved, trigger }: RoomFormProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent>
        {open && (
          <RoomFormBody
            room={room}
            onSaved={() => {
              setOpen(false)
              onSaved()
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function RoomFormBody({ room, onSaved }: { room?: RoomDTO; onSaved: () => void }) {
  const [isSaving, setIsSaving] = React.useState(false)
  const [name, setName] = React.useState(room?.name ?? "")
  const [gender, setGender] = React.useState(room?.gender ?? "Mixed")
  const [capacity, setCapacity] = React.useState(String(room?.capacity ?? ""))
  const hasCustomAgeRange = Boolean(room && !AGE_RANGE_OPTIONS.includes(room.ageRange))
  const [ageRange, setAgeRange] = React.useState(
    hasCustomAgeRange ? "Other" : (room?.ageRange ?? "Any")
  )
  const [customAgeRange, setCustomAgeRange] = React.useState(
    hasCustomAgeRange ? (room?.ageRange ?? "") : ""
  )

  const isEdit = Boolean(room)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setIsSaving(true)

    const finalAgeRange = ageRange === "Other" ? customAgeRange.trim() : ageRange

    try {
      if (isEdit && room) {
        await apiRequest(`/api/rooms/${room._id}`, {
          method: "PUT",
          body: JSON.stringify({ name, gender, capacity, ageRange: finalAgeRange }),
        })
        toast.success("Room updated.")
      } else {
        await apiRequest("/api/rooms", {
          method: "POST",
          body: JSON.stringify({ name, gender, capacity, ageRange: finalAgeRange }),
        })
        toast.success("Room created.")
      }
      onSaved()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save room.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{isEdit ? "Edit Room" : "Add Room"}</DialogTitle>
        <DialogDescription>
          {isEdit ? "Update this room's details." : "Create a new room for campers."}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4 py-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="room-name">Name</Label>
          <Input
            id="room-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Gender</Label>
          <Select value={gender} onValueChange={(value) => value && setGender(value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Mixed">Mixed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="room-capacity">Capacity</Label>
          <Input
            id="room-capacity"
            type="number"
            min={1}
            value={capacity}
            onChange={(event) => setCapacity(event.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Age Range</Label>
          <Select value={ageRange} onValueChange={(value) => value && setAgeRange(value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AGE_RANGE_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
              <SelectItem value="Other">Other…</SelectItem>
            </SelectContent>
          </Select>
          {ageRange === "Other" && (
            <Input
              placeholder="e.g. 18-21"
              value={customAgeRange}
              onChange={(event) => setCustomAgeRange(event.target.value)}
              required
            />
          )}
        </div>
      </div>

      <DialogFooter>
        <Button type="submit" disabled={isSaving}>
          {isEdit ? "Save Changes" : "Create Room"}
        </Button>
      </DialogFooter>
    </form>
  )
}
