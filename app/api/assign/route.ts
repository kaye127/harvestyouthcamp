import { NextResponse } from "next/server"

import { autoAssignCampers } from "@/lib/assign"

export async function POST() {
  try {
    const result = await autoAssignCampers()
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: "Auto-assign failed." }, { status: 500 })
  }
}
