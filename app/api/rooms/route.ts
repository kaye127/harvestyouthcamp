import { NextRequest, NextResponse } from "next/server"

import { connectToDatabase } from "@/lib/mongodb"
import { RoomModel } from "@/lib/models/Room"
import { CamperModel } from "@/lib/models/Camper"

export async function GET() {
  try {
    await connectToDatabase()

    const rooms = await RoomModel.find().sort({ name: 1 })
    const roomsWithOccupancy = await Promise.all(
      rooms.map(async (room) => {
        const occupants = await CamperModel.find({ roomId: room._id }, "fullName")
        return {
          ...room.toObject(),
          occupancy: occupants.length,
          occupants,
        }
      })
    )

    return NextResponse.json(roomsWithOccupancy)
  } catch {
    return NextResponse.json({ error: "Failed to load rooms." }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase()

    const body = await request.json()
    const { name, gender, capacity, ageRange } = body

    if (!name || !gender || !capacity) {
      return NextResponse.json(
        { error: "name, gender, and capacity are required." },
        { status: 400 }
      )
    }

    const room = await RoomModel.create({
      name,
      gender,
      capacity: Number(capacity),
      ageRange: ageRange || "Any",
    })

    return NextResponse.json(room, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to create room." }, { status: 500 })
  }
}
