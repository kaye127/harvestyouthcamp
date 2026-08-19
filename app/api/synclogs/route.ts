import { NextResponse } from "next/server"

import { connectToDatabase } from "@/lib/mongodb"
import { SyncLogModel } from "@/lib/models/SyncLog"

export async function GET() {
  try {
    await connectToDatabase()
    const logs = await SyncLogModel.find().sort({ syncedAt: -1 }).limit(5)
    return NextResponse.json(logs)
  } catch {
    return NextResponse.json({ error: "Failed to load sync history." }, { status: 500 })
  }
}
