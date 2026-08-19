import { connectToDatabase } from "@/lib/mongodb"
import { CamperModel } from "@/lib/models/Camper"
import { RoomModel } from "@/lib/models/Room"

export type AssignResult = {
  assigned: number
  skipped: number
  unplaceable: string[]
}

export async function autoAssignCampers(): Promise<AssignResult> {
  await connectToDatabase()

  const [unassignedCampers, rooms] = await Promise.all([
    CamperModel.find({ roomId: null }),
    RoomModel.find(),
  ])

  const occupancy = new Map<string, number>()
  for (const room of rooms) {
    occupancy.set(
      room._id.toString(),
      await CamperModel.countDocuments({ roomId: room._id })
    )
  }

  let assigned = 0
  const unplaceable: string[] = []

  for (const camper of unassignedCampers) {
    const eligibleRooms = rooms
      .filter((room) => room.gender === camper.gender || room.gender === "Mixed")
      .filter((room) => room.ageRange === camper.ageRange || room.ageRange === "Any")
      .filter((room) => (occupancy.get(room._id.toString()) ?? 0) < room.capacity)
      .sort((a, b) => {
        const spaceA = a.capacity - (occupancy.get(a._id.toString()) ?? 0)
        const spaceB = b.capacity - (occupancy.get(b._id.toString()) ?? 0)
        return spaceB - spaceA
      })

    const room = eligibleRooms[0]

    if (!room) {
      unplaceable.push(camper.fullName)
      continue
    }

    camper.roomId = room._id
    await camper.save()

    occupancy.set(room._id.toString(), (occupancy.get(room._id.toString()) ?? 0) + 1)
    assigned += 1
  }

  return { assigned, skipped: 0, unplaceable }
}
