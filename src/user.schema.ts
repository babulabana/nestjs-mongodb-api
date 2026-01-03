import { Schema, Document } from 'mongoose';

export interface User extends Document {
  name: string;
  age: number;
  mobileNo: string;
  profileImage?: string;
  gallery?: string[];
  documents?: string[];
}

export const UserSchema = new Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  mobileNo: { type: String, required: true },
  profileImage: { type: String, default: null },
  gallery: { type: [String], default: [] },
  documents: { type: [String], default: [] },
});
