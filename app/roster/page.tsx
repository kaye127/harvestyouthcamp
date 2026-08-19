"use client"

import * as React from "react"
import useSWR from "swr"
import { CheckCircle2, XCircle } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatsBar } from "@/components/stats-bar"
import { CamperDetailSheet } from "@/components/camper-detail-sheet"
import { fetcher } from "@/lib/fetcher"
import { AGE_RANGE_OPTIONS } from "@/lib/types"
import type { CamperDTO, RoomDTO } from "@/lib/types"

const ALL = "__all__"

export default function RosterPage() {
  const [search, setSearch] = React.useState("")
  const [department, setDepartment] = React.useState(ALL)
  const [gender, setGender] = React.useState(ALL)
  const [ageRange, setAgeRange] = React.useState(ALL)
  const [assignedFilter, setAssignedFilter] = React.useState(ALL)
  const [selectedCamper, setSelectedCamper] = React.useState<CamperDTO | null>(null)
  const [sheetOpen, setSheetOpen] = React.useState(false)

  const { data: rooms } = useSWR<RoomDTO[]>("/api/rooms", fetcher)
  const { data: allCampers } = useSWR<CamperDTO[]>("/api/campers", fetcher)

  const query = new URLSearchParams()
  if (search) query.set("search", search)
  if (department !== ALL) query.set("department", department)
  if (gender !== ALL) query.set("gender", gender)
  if (ageRange !== ALL) query.set("ageRange", ageRange)
  if (assignedFilter !== ALL) query.set("assigned", assignedFilter)

  const {
    data: campers,
    isLoading,
    mutate,
  } = useSWR<CamperDTO[]>(`/api/campers?${query.toString()}`, fetcher)

  const departments = React.useMemo(
    () => Array.from(new Set((allCampers ?? []).map((c) => c.department).filter(Boolean))),
    [allCampers]
  )

  const total = allCampers?.length ?? 0
  const assigned = allCampers?.filter((c) => c.roomId).length ?? 0

  function refresh() {
    mutate()
  }

  function openCamper(camper: CamperDTO) {
    setSelectedCamper(camper)
    setSheetOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Roster</h1>
        <p className="text-muted-foreground text-sm">
          Full list of registered campers and their room assignments.
        </p>
      </div>

      <StatsBar total={total} assigned={assigned} />

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Search by name…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="max-w-56"
        />
        <Select value={department} onValueChange={(value) => setDepartment(value ?? ALL)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept} value={dept}>
                {dept}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={gender} onValueChange={(value) => setGender(value ?? ALL)}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All genders</SelectItem>
            <SelectItem value="Male">Male</SelectItem>
            <SelectItem value="Female">Female</SelectItem>
          </SelectContent>
        </Select>
        <Select value={ageRange} onValueChange={(value) => setAgeRange(value ?? ALL)}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Age Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All ages</SelectItem>
            {AGE_RANGE_OPTIONS.filter((o) => o !== "Any").map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={assignedFilter} onValueChange={(value) => setAssignedFilter(value ?? ALL)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Room status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All campers</SelectItem>
            <SelectItem value="true">Assigned</SelectItem>
            <SelectItem value="false">Unassigned</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      )}

      {!isLoading && campers && (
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
              <TableHead>Room</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {campers.map((camper) => (
              <TableRow
                key={camper._id}
                className="cursor-pointer"
                onClick={() => openCamper(camper)}
              >
                <TableCell className="font-medium">{camper.fullName}</TableCell>
                <TableCell>{camper.branch}</TableCell>
                <TableCell>{camper.ageRange}</TableCell>
                <TableCell>{camper.gender}</TableCell>
                <TableCell>{camper.department}</TableCell>
                <TableCell>
                  {camper.paidViaMomo ? (
                    <CheckCircle2 className="size-4 text-green-600" />
                  ) : (
                    <XCircle className="size-4 text-muted-foreground" />
                  )}
                </TableCell>
                <TableCell>
                  {camper.hasAllergies ? (
                    <CheckCircle2 className="size-4 text-amber-600" />
                  ) : (
                    <XCircle className="size-4 text-muted-foreground" />
                  )}
                </TableCell>
                <TableCell>
                  {camper.roomId ? (
                    <Badge variant="secondary">{camper.roomId.name}</Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground">
                      Unassigned
                    </Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <CamperDetailSheet
        camper={selectedCamper}
        rooms={rooms ?? []}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onChanged={refresh}
      />
    </div>
  )
}
