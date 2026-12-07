import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IDepartment extends Document {
  _id: Types.ObjectId;
  code: string;
  name: string;
  description?: string;
  officeLocation?: string;
  contactEmail?: string;
  contactPhone?: string;
  officeHead?: string;
  categories: string[];
  permissions: string[];
  defaultSlaHours: number;
  escalationChain: Types.ObjectId[];
  isActive: boolean;
  revokedAt?: Date;
  revokedReason?: string;
}

const departmentSchema = new Schema<IDepartment>({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  officeLocation: { type: String },
  contactEmail: { type: String },
  contactPhone: { type: String },
  officeHead: { type: String },
  categories: [{ type: String }],
  permissions: {
    type: [String],
    default: ['VIEW_QUEUE', 'UPDATE_STATUS', 'RESOLVE_COMPLAINT'],
  },
  defaultSlaHours: { type: Number, required: true, default: 48 },
  escalationChain: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  isActive: { type: Boolean, default: true },
  revokedAt: { type: Date },
  revokedReason: { type: String },
});

export const Department = mongoose.model<IDepartment>('Department', departmentSchema);
