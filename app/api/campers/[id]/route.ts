import { NextRequest, NextResponse } from "next/server"

import { connectToDatabase } from "@/lib/mongodb"
import { CamperModel } from "@/lib/models/Camper"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase()
    const { id } = await params
    const body = await request.json()
    const roomId = body.roomId ?? null

    const camper = await CamperModel.findByIdAndUpdate(
      id,
      { $set: { roomId } },
      { new: true }
    ).populate("roomId", "name gender ageRange")

    if (!camper) {
      return NextResponse.json({ error: "Camper not found." }, { status: 404 })
    }

    return NextResponse.json(camper)
  } catch {
    return NextResponse.json({ error: "Failed to update camper." }, { status: 500 })
  }
}
