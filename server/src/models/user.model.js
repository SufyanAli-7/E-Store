import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema({
    uid: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'superAdmin'], default: 'user' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

export default User;