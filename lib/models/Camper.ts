import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose"

const CamperSchema = new Schema({
  fullName: { type: String, required: true },
  branch: { type: String, default: "" },
  hasAllergies: { type: Boolean, default: false },
  allergyDetails: { type: String, default: "" },
  emergencyContact: { type: String, default: "" },
  department: { type: String, default: "" },
  paidViaMomo: { type: Boolean, default: false },
  ageRange: { type: String, default: "" },
  gender: { type: String, default: "" },
  roomId: { type: Schema.Types.ObjectId, ref: "Room", default: null },
  importedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  sheetRowHash: { type: String, default: "" },
})

CamperSchema.index({ fullName: 1 })

export type Camper = InferSchemaType<typeof CamperSchema> & { _id: mongoose.Types.ObjectId }

export const CamperModel: Model<Camper> =
  (mongoose.models.Camper as Model<Camper>) || mongoose.model<Camper>("Camper", CamperSchema)
