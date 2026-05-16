import Product from '../models/product.model.js';
import multer from 'multer';
import cloudinary from '../config/cloudinary.js';
import getRandomId  from '../config/global.js';

const storage = multer.memoryStorage();
export const upload = multer({ storage });

export const createProduct = async (req, res) => {
    try{
        const { uid , role } = req;
        
        console.log('User ID:', uid);
        console.log('User Role:', role);

        if (role !== 'superAdmin' || !uid) {
            return res.status(403).json({ message: 'Access denied. SuperAdmins only.', isError: true });
        }

        const formData = req.body;

        let imageUrl = '';
        let imagePublicId = '';
        if (req.files['image'] && req.files['image'][0]) {
            await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    { folder: 'estore/products/images/' },
                    (error, result) => {
                        if (error) {
                            return reject(error);
                        }
                        imageUrl = result.secure_url
                        imagePublicId = result.public_id
                        resolve();
                    })
                uploadStream.end(req.files['image'][0].buffer);
            })
        }
        
        const { name, description, price, category, stock, status = 'active' } = formData;

        if (!name || !description || !price || !category || !stock || !status) {
            return res.status(400).json({ message: 'All fields are required', isError: true });
        }
        const newProduct = new Product({
            id: getRandomId(),
            uid,
            name,
            description,
            price,
            category,
            stock,
            status,
            imageUrl,
            imagePublicId
        });

        await newProduct.save();

        res.status(201).json({ message: 'Product created successfully', isError: false, product: newProduct });
    }
    catch (error) {
        res.status(500).json({ message: error.message, isError: true });
    }
}



export const allProducts = async (req, res) => {
    try {
        const { uid , role } = req;  
        
        if ( !uid || !role) {
            return res.status(403).json({ message: 'Access denied. Please log in.', isError: true });
        }
         
        let products = [];
        if (role === 'superAdmin') {
            products = await Product.find();
        }else {
            products = await Product.find({ status: 'active' });
        }
     
        res.status(200).json({ message: 'Products retrieved successfully', isError: false, products });
    }
    catch (error) {
        res.status(500).json({ message: error.message, isError: true });
    }
}

export const publicAllProducts = async (req, res) => {
    try {
        const products = await Product.find({ status: 'active' });
        res.status(200).json({ message: 'Products retrieved successfully', isError: false, products });
    }
    catch (error) {
        res.status(500).json({ message: error.message, isError: true });
    }
}

export const getSingleProduct = async (req, res) => {
    try {
        const { uid , role } = req;
        if (role !== 'superAdmin' || !uid) {
            return res.status(403).json({ message: 'Access denied. SuperAdmins only.', isError: true });
        }

        const { id } = req.params;
        const product = await Product.findOne({ id });

        if (!product) {
            return res.status(404).json({ message: 'Product not found', isError: true });
        }

        res.status(200).json({ message: 'Product retrieved successfully', isError: false, product });
    }
    catch (error) {
        res.status(500).json({ message: error.message, isError: true });
    }
}



export const updateProduct = async (req, res) => {
    try {
        const { uid , role } = req;

        if (role !== 'superAdmin' || !uid) {
            return res.status(403).json({ message: 'Access denied. SuperAdmins only.', isError: true });
        }

        const { id } = req.params;
        const formData = req.body;
        const product = await Product.findOne({ id });

        if (!product) {
            return res.status(404).json({ message: 'Product not found', isError: true });
        }

        const { name, description, price, category, stock, status = product.status } = formData;

        if (!name || !description || !price || !category || !stock || !status) {
            return res.status(400).json({ message: 'All fields are required', isError: true });
        }

        let imageUrl = product.imageUrl;
        let imagePublicId = product.imagePublicId;
        if (req.files?.image && req.files.image[0]) {
            await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    { folder: 'estore/products/images/' },
                    (error, result) => {
                        if (error) {
                            return reject(error);
                        }
                        imageUrl = result.secure_url
                        imagePublicId = result.public_id
                        resolve();
                    })
                uploadStream.end(req.files.image[0].buffer);
            })
        }

        const updatedData = {
            name,
            description,
            price,
            category,
            stock,
            status,
            imageUrl,
            imagePublicId
        };
        const updatedProduct = await Product.updateOne({ id }, { $set: updatedData } , { new: true });
        res.status(200).json({ message: 'Product updated successfully', isError: false, product: updatedProduct });
    }
    catch (error) {
        res.status(500).json({ message: error.message, isError: true });
    }

}


export const deleteProduct = async (req, res) => {
    try {
        const { uid , role } = req;
        if (role !== 'superAdmin' || !uid) {
            return res.status(403).json({ message: 'Access denied. SuperAdmins only.', isError: true });
        }
        const { id } = req.params;
        const product = await Product.findOne({ id });

        if (!product) {
            return res.status(404).json({ message: 'Product not found', isError: true });
        }

        if (product.imagePublicId) {
            await cloudinary.uploader.destroy(product.imagePublicId);
        }

        await Product.deleteOne({ id });
        res.status(200).json({ message: 'Product deleted successfully', isError: false });
    }
    catch (error) {
        res.status(500).json({ message: error.message, isError: true });
    }
}
