import e from 'express';
import mongoose from 'mongoose';

const { Schema } = mongoose;

const productSchema = new Schema({
    id: { type: String, required: true, unique: true },
    uid: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, enum: ['Electronics', 'Clothing', 'Books', 'Home & Kitchen'], required: true },
    stock: { type: Number, required: true },
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, required: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

export default Product;