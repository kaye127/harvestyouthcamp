import crypto from "crypto"
import Papa from "papaparse"

import { connectToDatabase } from "@/lib/mongodb"
import { CamperModel } from "@/lib/models/Camper"
import { SyncLogModel } from "@/lib/models/SyncLog"

type SheetRow = Record<string, string>

function toBoolean(value: string | undefined): boolean {
  return (value ?? "").trim().toLowerCase() === "yes"
}

function hashRow(row: SheetRow): string {
  return crypto.createHash("md5").update(JSON.stringify(row)).digest("hex")
}

export class SyncConfigError extends Error {}
export class SyncFetchError extends Error {}

export type SyncResult = {
  added: number
  updated: number
  unchanged: number
  total: number
}

export async function syncFromGoogleSheet(): Promise<SyncResult> {
  const csvUrl = process.env.GOOGLE_SHEET_CSV_URL

  if (!csvUrl) {
    throw new SyncConfigError(
      "GOOGLE_SHEET_CSV_URL is not configured. Add it to your .env.local."
    )
  }

  let csvText: string
  try {
    const response = await fetch(csvUrl, { cache: "no-store" })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    csvText = await response.text()
  } catch {
    throw new SyncFetchError(
      "Could not fetch Google Sheet. Check the CSV URL in your .env.local and ensure the sheet is published."
    )
  }

  const parsed = Papa.parse<SheetRow>(csvText, {
    header: true,
    skipEmptyLines: true,
  })

  const rows = parsed.data.filter((row) => (row["Full Name"] ?? "").trim().length > 0)

  await connectToDatabase()

  let added = 0
  let updated = 0
  let unchanged = 0

  for (const row of rows) {
    const fullName = (row["Full Name"] ?? "").trim()
    const sheetRowHash = hashRow(row)

    const existing = await CamperModel.findOne({
      fullName: { $regex: `^${fullName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    })

    const fields = {
      fullName,
      branch: (row["Branch"] ?? "").trim(),
      hasAllergies: toBoolean(row["Any Allergies?"]),
      allergyDetails: (row["If yes please state"] ?? "").trim(),
      emergencyContact: (row["Emergency Contact (provide name and number)"] ?? "").trim(),
      department: (row["Join a Department"] ?? "").trim(),
      paidViaMomo: toBoolean(row["Pay via momo?"]),
      ageRange: (row["Age Range"] ?? "").trim(),
      gender: (row["Gender"] ?? "").trim(),
      sheetRowHash,
      updatedAt: new Date(),
    }

    if (!existing) {
      await CamperModel.create({
        ...fields,
        roomId: null,
        importedAt: new Date(),
      })
      added += 1
      continue
    }

    if (existing.sheetRowHash === sheetRowHash) {
      unchanged += 1
      continue
    }

    await CamperModel.updateOne({ _id: existing._id }, { $set: fields })
    updated += 1
  }

  const result: SyncResult = {
    added,
    updated,
    unchanged,
    total: rows.length,
  }

  await SyncLogModel.create({ syncedAt: new Date(), ...result })

  return result
}
