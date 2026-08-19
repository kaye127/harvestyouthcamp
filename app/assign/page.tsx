"use client"

import * as React from "react"
import useSWR from "swr"
import { Loader2, Users } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { RoomAssignSelect } from "@/components/room-assign-select"
import { AssignResultCard, type AssignResultData } from "@/components/assign-result-card"
import { apiRequest, fetcher } from "@/lib/fetcher"
import type { CamperDTO, RoomDTO } from "@/lib/types"

export default function AssignPage() {
  const {
    data: campers,
    isLoading,
    mutate: mutateCampers,
  } = useSWR<CamperDTO[]>("/api/campers?assigned=false", fetcher)
  const { data: rooms, mutate: mutateRooms } = useSWR<RoomDTO[]>("/api/rooms", fetcher)
  const [isAssigning, setIsAssigning] = React.useState(false)
  const [result, setResult] = React.useState<AssignResultData | null>(null)

  const unassignedCount = campers?.length ?? 0
  const roomsWithSpace = rooms?.filter((room) => room.occupancy < room.capacity).length ?? 0
  const roomsFull = rooms?.filter((room) => room.occupancy >= room.capacity).length ?? 0

  async function handleAutoAssign() {
    setIsAssigning(true)
    try {
      const response = await apiRequest<AssignResultData & { skipped: number }>(
        "/api/assign",
        { method: "POST" }
      )
      setResult(response)
      toast.success(`${response.assigned} camper(s) assigned.`)
      mutateCampers()
      mutateRooms()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Auto-assign failed.")
    } finally {
      setIsAssigning(false)
    }
  }

  function refresh() {
    mutateCampers()
    mutateRooms()
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Room Assignment</h1>
        <p className="text-muted-foreground text-sm">
          Automatically assign unassigned campers, or handle exceptions manually.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total unassigned
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{unassignedCount}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Rooms with space
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{roomsWithSpace}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Rooms full
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{roomsFull}</CardContent>
        </Card>
      </div>

      {!isLoading && unassignedCount === 0 ? (
        <Card>
          <CardContent className="flex items-center gap-2 py-8 text-center text-muted-foreground justify-center">
            <Users className="size-5" /> Everyone is assigned.
          </CardContent>
        </Card>
      ) : (
        <Button onClick={handleAutoAssign} disabled={isAssigning || unassignedCount === 0} size="lg">
          {isAssigning && <Loader2 className="mr-2 size-4 animate-spin" />}
          Auto-Assign All Unassigned
        </Button>
      )}

      {result && <AssignResultCard result={result} />}

      {campers && campers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Unassigned Campers</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Age Range</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Allergies</TableHead>
                  <TableHead>Assign</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campers.map((camper) => (
                  <TableRow key={camper._id}>
                    <TableCell className="font-medium">{camper.fullName}</TableCell>
                    <TableCell>{camper.branch}</TableCell>
                    <TableCell>{camper.ageRange}</TableCell>
                    <TableCell>{camper.gender}</TableCell>
                    <TableCell>{camper.department}</TableCell>
                    <TableCell>
                      <Badge variant={camper.paidViaMomo ? "default" : "outline"}>
                        {camper.paidViaMomo ? "Paid" : "Unpaid"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={camper.hasAllergies ? "destructive" : "outline"}>
                        {camper.hasAllergies ? "Yes" : "No"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <RoomAssignSelect
                        camperId={camper._id}
                        currentRoomId={camper.roomId?._id ?? null}
                        rooms={rooms ?? []}
                        onChanged={refresh}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
