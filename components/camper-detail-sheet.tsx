"use client"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { RoomAssignSelect } from "@/components/room-assign-select"
import type { CamperDTO, RoomDTO } from "@/lib/types"

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs font-medium text-muted-foreground uppercase">{label}</div>
      <div className="text-sm">{value || <span className="text-muted-foreground">—</span>}</div>
    </div>
  )
}

export function CamperDetailSheet({
  camper,
  rooms,
  open,
  onOpenChange,
  onChanged,
}: {
  camper: CamperDTO | null
  rooms: RoomDTO[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="gap-0 px-6">
        {camper && (
          <>
            <SheetHeader className="px-0">
              <SheetTitle>{camper.fullName}</SheetTitle>
              <SheetDescription>Camper details and room assignment</SheetDescription>
            </SheetHeader>

            <div className="flex flex-col gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Branch" value={camper.branch} />
                <Field label="Gender" value={camper.gender} />
                <Field label="Age Range" value={camper.ageRange} />
                <Field label="Department" value={camper.department} />
              </div>

              <Field label="Emergency Contact" value={camper.emergencyContact} />

              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase">
                  Allergies
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant={camper.hasAllergies ? "destructive" : "outline"}>
                    {camper.hasAllergies ? "Yes" : "No"}
                  </Badge>
                  {camper.hasAllergies && camper.allergyDetails && (
                    <span className="text-sm">{camper.allergyDetails}</span>
                  )}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase">
                  Payment
                </div>
                <Badge variant={camper.paidViaMomo ? "default" : "outline"} className="mt-1">
                  {camper.paidViaMomo ? "Paid via MoMo" : "Not paid"}
                </Badge>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-medium text-muted-foreground uppercase">
                  Room Assignment
                </div>
                <RoomAssignSelect
                  camperId={camper._id}
                  currentRoomId={camper.roomId?._id ?? null}
                  rooms={rooms}
                  onChanged={onChanged}
                />
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
