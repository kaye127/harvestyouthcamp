import { NextRequest, NextResponse } from "next/server"

import { connectToDatabase } from "@/lib/mongodb"
import { CamperModel } from "@/lib/models/Camper"

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase()

    const { searchParams } = new URL(request.url)
    const department = searchParams.get("department")
    const gender = searchParams.get("gender")
    const ageRange = searchParams.get("ageRange")
    const assigned = searchParams.get("assigned")
    const search = searchParams.get("search")

    const query: Record<string, unknown> = {}
    if (department) query.department = department
    if (gender) query.gender = gender
    if (ageRange) query.ageRange = ageRange
    if (assigned === "true") query.roomId = { $ne: null }
    if (assigned === "false") query.roomId = null
    if (search) query.fullName = { $regex: search, $options: "i" }

    const campers = await CamperModel.find(query)
      .populate("roomId", "name gender ageRange")
      .sort({ fullName: 1 })

    return NextResponse.json(campers)
  } catch {
    return NextResponse.json({ error: "Failed to load campers." }, { status: 500 })
  }
}
