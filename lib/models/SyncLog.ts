import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose"

const SyncLogSchema = new Schema({
  syncedAt: { type: Date, default: Date.now },
  added: { type: Number, required: true },
  updated: { type: Number, required: true },
  unchanged: { type: Number, required: true },
  total: { type: Number, required: true },
})

export type SyncLog = InferSchemaType<typeof SyncLogSchema> & { _id: mongoose.Types.ObjectId }

export const SyncLogModel: Model<SyncLog> =
  (mongoose.models.SyncLog as Model<SyncLog>) || mongoose.model<SyncLog>("SyncLog", SyncLogSchema)
