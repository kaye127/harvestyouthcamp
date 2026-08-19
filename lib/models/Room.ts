import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose"

const RoomSchema = new Schema({
  name: { type: String, required: true },
  gender: { type: String, enum: ["Male", "Female", "Mixed"], required: true },
  capacity: { type: Number, required: true },
  ageRange: { type: String, default: "Any" },
  createdAt: { type: Date, default: Date.now },
})

export type Room = InferSchemaType<typeof RoomSchema> & { _id: mongoose.Types.ObjectId }

export const RoomModel: Model<Room> =
  (mongoose.models.Room as Model<Room>) || mongoose.model<Room>("Room", RoomSchema)
