import { Router } from 'express';
import verifyToken from '../middlewares/auth.middleware.js';
import { allProducts, createProduct, deleteProduct, getSingleProduct, publicAllProducts, updateProduct, upload } from '../controllers/product.controller.js';
const productRouter = Router();


productRouter.post('/create', verifyToken, upload.fields([{ name: 'image' }]), createProduct);
productRouter.get('/all', verifyToken, allProducts);
productRouter.get('/get-single/:id', verifyToken, getSingleProduct);
productRouter.patch('/update/:id', verifyToken, upload.fields([{ name: 'image' }]), updateProduct);
productRouter.delete('/delete/:id', verifyToken, deleteProduct);

productRouter.get('/public-all', publicAllProducts);


export default productRouter;