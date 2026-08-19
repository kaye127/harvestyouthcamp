import { NextResponse } from "next/server"

import { SyncConfigError, SyncFetchError, syncFromGoogleSheet } from "@/lib/sync"

export async function POST() {
  try {
    const result = await syncFromGoogleSheet()
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof SyncConfigError || error instanceof SyncFetchError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json({ error: "Sync failed unexpectedly." }, { status: 500 })
  }
}
