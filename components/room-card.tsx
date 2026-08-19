"use client"

import * as React from "react"
import { Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { RoomForm } from "@/components/room-form"
import { ApiError, apiRequest } from "@/lib/fetcher"
import type { RoomDTO } from "@/lib/types"

export function RoomCard({ room, onChanged }: { room: RoomDTO; onChanged: () => void }) {
  const [isDeleting, setIsDeleting] = React.useState(false)

  async function handleDelete() {
    setIsDeleting(true)
    try {
      await apiRequest(`/api/rooms/${room._id}`, { method: "DELETE" })
      toast.success("Room deleted.")
      onChanged()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to delete room.")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <CardTitle>{room.name}</CardTitle>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge variant="secondary">{room.gender}</Badge>
            <Badge variant="outline">{room.ageRange}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div>
          <div className="mb-1 flex justify-between text-sm text-muted-foreground">
            <span>Occupancy</span>
            <span>
              {room.occupancy} / {room.capacity}
            </span>
          </div>
          <Progress value={(room.occupancy / room.capacity) * 100} />
        </div>
        {room.occupants.length > 0 && (
          <div className="max-h-32 overflow-y-auto rounded-md border p-2 text-sm">
            {room.occupants.map((occupant) => (
              <div key={occupant._id} className="py-0.5">
                {occupant.fullName}
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <RoomForm
          room={room}
          onSaved={onChanged}
          trigger={
            <Button variant="outline" size="sm">
              <Pencil className="size-4" /> Edit
            </Button>
          }
        />
        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button variant="destructive" size="sm" disabled={isDeleting}>
                <Trash2 className="size-4" /> Delete
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {room.name}?</AlertDialogTitle>
              <AlertDialogDescription>
                {room.occupancy > 0
                  ? `This room has ${room.occupancy} camper(s) assigned. Unassign them first.`
                  : "This action cannot be undone."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} disabled={room.occupancy > 0}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  )
}
