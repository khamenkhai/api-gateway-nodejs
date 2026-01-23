// models/user.model.ts
import mongoose, { Schema, InferSchemaType } from 'mongoose';

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['admin', 'user'], 
    default: 'user' 
  }
});

export type IUser = InferSchemaType<typeof UserSchema>;

const UserModel = mongoose.model<IUser>('User', UserSchema);

export default UserModel;