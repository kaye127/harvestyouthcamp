export type RoomRef = {
  _id: string
  name: string
  gender: string
  ageRange: string
}

export type CamperDTO = {
  _id: string
  fullName: string
  branch: string
  hasAllergies: boolean
  allergyDetails: string
  emergencyContact: string
  department: string
  paidViaMomo: boolean
  ageRange: string
  gender: string
  roomId: RoomRef | null
  importedAt: string
  updatedAt: string
}

export type RoomDTO = {
  _id: string
  name: string
  gender: "Male" | "Female" | "Mixed"
  capacity: number
  ageRange: string
  createdAt: string
  occupancy: number
  occupants: { _id: string; fullName: string }[]
}

export type SyncLogDTO = {
  _id: string
  syncedAt: string
  added: number
  updated: number
  unchanged: number
  total: number
}

export const AGE_RANGE_OPTIONS = ["Any", "6-8", "9-11", "12-14", "15-17"]
