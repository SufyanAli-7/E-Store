import User from '../models/User.model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import getRandomId  from '../config/global.js';
import config from '../config/config.js';

    
export const register = async (req, res) => {

    try {
        const { fullName, email, password } = req.body;
        
    // Validate input
    if (!fullName || !email || !password) {
        return res.status(400).json({ message: 'All fields are required', isError: true });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ message: 'User already exists', isError: true });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newData = { uid: getRandomId(), fullName, email, password: hashedPassword };

    // Create the user
    const user = new User(newData);

    await user.save();

    res.status(201).json({ message: 'User registered successfully', user , isError: false });

    }
    catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
};


export const login = async (req, res) => {

    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'All fields are required', isError: true });
        }

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'Invalid email or password', isError: true });
        }

        if (user.status === 'inactive') {
            return res.status(403).json({ message: 'Your account is inactive. Please contact admin.', isError: true });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password', isError: true });
        }

        // Generate JWT token
        const token = jwt.sign({ uid: user.uid , role: user.role }, config.JWT_SECRET, { expiresIn: '1d' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: config.NODE_ENV === 'production',
            sameSite: config.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(200).json({ message: 'Login successful', isError: false });

    } catch (error) {
        console.error('Error logging in user:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
};


// Logout user by clearing the token cookie
export const logout = (req, res) => {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        });

        res.status(200).json({isError: false, message: 'Logout Successful'});
    }
    catch (error) {
        res.status(500).json({isError: true, message: error.message});
    }
}