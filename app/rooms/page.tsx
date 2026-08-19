"use client"

import useSWR from "swr"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { RoomForm } from "@/components/room-form"
import { RoomCard } from "@/components/room-card"
import { fetcher } from "@/lib/fetcher"
import type { RoomDTO } from "@/lib/types"

export default function RoomsPage() {
  const { data: rooms, isLoading, mutate } = useSWR<RoomDTO[]>("/api/rooms", fetcher)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Rooms</h1>
          <p className="text-muted-foreground text-sm">
            Manage rooms available for camper assignment.
          </p>
        </div>
        <RoomForm
          onSaved={() => mutate()}
          trigger={
            <Button>
              <Plus className="size-4" /> Add Room
            </Button>
          }
        />
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-64 w-full" />
          ))}
        </div>
      )}

      {!isLoading && rooms && rooms.length === 0 && (
        <div className="rounded-md border border-dashed py-16 text-center text-muted-foreground">
          No rooms yet. Add your first room to get started.
        </div>
      )}

      {!isLoading && rooms && rooms.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard key={room._id} room={room} onChanged={() => mutate()} />
          ))}
        </div>
      )}
    </div>
  )
}
