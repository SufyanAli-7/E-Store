import mongoose from 'mongoose';

const { Schema } = mongoose;

const orderItemSchema = new Schema(
	{
		productId: { type: String, required: true },
		name: { type: String, required: true },
		price: { type: Number, required: true },
		quantity: { type: Number, required: true, min: 1, default: 1 },
		imageUrl: { type: String, required: true },
		category: { type: String, required: true },
	},
	{ _id: false }
);

const shippingAddressSchema = new Schema(
	{
		fullName: { type: String },
		phone: { type: String },
		address: { type: String },
		city: { type: String },
		state: { type: String },
		postalCode: { type: String },
		country: { type: String },
	},
	{ _id: false }
);

const orderSchema = new Schema(
	{
		id: { type: String, required: true, unique: true },
		uid: { type: String, required: true },
		items: { type: [orderItemSchema], required: true },
		totalAmount: { type: Number, required: true, min: 0 },
		shippingAddress: { type: shippingAddressSchema, default: {} },		
		paymentStatus: {
			type: String,
			enum: ['pending', 'paid', 'failed', 'refunded'],
			default: 'pending',
		},
		status: {
			type: String,
			enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
			default: 'pending',
		},
	},
	{ timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);

export default Order;
