import Order from '../models/order.model.js';
import Product from '../models/product.model.js';
import getRandomId from '../config/global.js';

export const createOrder = async (req, res) => {
    let decrementedItems = [];

    try {
        const { uid } = req;

        if (!uid) {
            return res.status(401).json({ message: 'Unauthorized', isError: true });
        }

        const { items, totalAmount, shippingAddress, paymentMethod } = req.body;
 
        if (!Array.isArray(items) || items.length === 0 || totalAmount === undefined || totalAmount === null) {
            return res.status(400).json({ message: 'Items and totalAmount are required', isError: true });
        }

        const stockRequirements = new Map();

        for (const item of items) {
            const productId = item?.productId;
            const quantity = Number(item?.quantity ?? 1);

            if (!productId || !Number.isFinite(quantity) || quantity < 1) {
                return res.status(400).json({ message: 'Each item must include a valid productId and quantity', isError: true });
            }

            stockRequirements.set(productId, (stockRequirements.get(productId) || 0) + quantity);
        }

        const productIds = [...stockRequirements.keys()];
        const products = await Product.find({ id: { $in: productIds } });

        if (products.length !== productIds.length) {
            const foundIds = new Set(products.map((product) => product.id));
            const missingProductId = productIds.find((productId) => !foundIds.has(productId));

            return res.status(404).json({
                message: missingProductId ? `Product not found: ${missingProductId}` : 'Product not found',
                isError: true,
            });
        }

        const productMap = new Map(products.map((product) => [product.id, product]));

        for (const [productId, quantity] of stockRequirements.entries()) {
            const product = productMap.get(productId);

            if (product.stock < quantity) {
                return res.status(400).json({
                    message: `Insufficient stock for ${product.name}`,
                    isError: true,
                });
            }
        }

        for (const [productId, quantity] of stockRequirements.entries()) {
            const updatedProduct = await Product.findOneAndUpdate(
                { id: productId, stock: { $gte: quantity } },
                { $inc: { stock: -quantity } },
                { new: true }
            );

            if (!updatedProduct) {
                throw new Error(`Failed to update stock for product ${productId}`);
            }

            decrementedItems.push({ productId, quantity });
        }

        const newOrder = new Order({
            id: getRandomId(),
            uid,
            items,
            totalAmount,
            shippingAddress,
            paymentMethod,
        });

        await newOrder.save();

        res.status(201).json({ message: 'Order created successfully', isError: false, order: newOrder });
    } catch (error) {
        if (decrementedItems.length > 0) {
            await Promise.all(
                decrementedItems.map(({ productId, quantity }) =>
                    Product.updateOne({ id: productId }, { $inc: { stock: quantity } })
                )
            );
        }

        console.error('Error creating order:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
};

export const getAllOrders = async (req, res) => {
    try {
        const { uid, role } = req;

        let orders;
        if (role === 'superAdmin') {
            orders = await Order.find();
        } else {
            orders = await Order.find({ uid });
        }

        res.status(200).json({ message: 'Orders retrieved successfully', isError: false, orders });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
};

export const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const { uid, role } = req;

        const order = await Order.findOne({ id });

        if (!order) {
            return res.status(404).json({ message: 'Order not found', isError: true });
        }

        if (role !== 'superAdmin' && order.uid !== uid) {
            return res.status(403).json({ message: 'Access denied.', isError: true });
        }

        res.status(200).json({ message: 'Order retrieved successfully', isError: false, order });
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
};

export const updateOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req;
        const updateData = req.body;

        if (role !== 'superAdmin') {
            return res.status(403).json({ message: 'Access denied. SuperAdmins only.', isError: true });
        }

        const updatedOrder = await Order.findOneAndUpdate(
            { id },
            updateData,
            { new: true }
        );

        if (!updatedOrder) {
            return res.status(404).json({ message: 'Order not found', isError: true });
        }

        res.status(200).json({ message: 'Order updated successfully', isError: false, order: updatedOrder });
    } catch (error) {
        console.error('Error updating order:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
};

export const deleteOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req;

        if (role !== 'superAdmin') {
            return res.status(403).json({ message: 'Access denied. SuperAdmins only.', isError: true });
        }

        const deletedOrder = await Order.findOneAndDelete({ id });

        if (!deletedOrder) {
            return res.status(404).json({ message: 'Order not found', isError: true });
        }

        res.status(200).json({ message: 'Order deleted successfully', isError: false, order: deletedOrder });
    } catch (error) {
        console.error('Error deleting order:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
};
