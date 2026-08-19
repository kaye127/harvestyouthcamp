import { NextRequest, NextResponse } from "next/server"

import { connectToDatabase } from "@/lib/mongodb"
import { RoomModel } from "@/lib/models/Room"
import { CamperModel } from "@/lib/models/Camper"

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase()
    const { id } = await params
    const body = await request.json()
    const { name, gender, capacity, ageRange } = body

    const room = await RoomModel.findByIdAndUpdate(
      id,
      {
        $set: {
          ...(name !== undefined && { name }),
          ...(gender !== undefined && { gender }),
          ...(capacity !== undefined && { capacity: Number(capacity) }),
          ...(ageRange !== undefined && { ageRange }),
        },
      },
      { new: true }
    )

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 })
    }

    return NextResponse.json(room)
  } catch {
    return NextResponse.json({ error: "Failed to update room." }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase()
    const { id } = await params

    const occupantCount = await CamperModel.countDocuments({ roomId: id })
    if (occupantCount > 0) {
      return NextResponse.json(
        {
          error: `This room has ${occupantCount} camper${occupantCount === 1 ? "" : "s"} assigned. Unassign them first.`,
        },
        { status: 409 }
      )
    }

    const room = await RoomModel.findByIdAndDelete(id)
    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to delete room." }, { status: 500 })
  }
}
