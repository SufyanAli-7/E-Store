import { Router } from 'express';
import verifyToken from '../middlewares/auth.middleware.js';
import { createOrder, deleteOrder, getAllOrders, getOrderById, updateOrder } from '../controllers/order.controller.js';
const orderRouter = Router();


orderRouter.get('/all', verifyToken, getAllOrders);
orderRouter.get('/get-single/:id', verifyToken, getOrderById);
orderRouter.post('/create', verifyToken, createOrder);
orderRouter.patch('/update/:id', verifyToken, updateOrder);
orderRouter.delete('/delete/:id', verifyToken, deleteOrder);





export default orderRouter;

