import User from '../models/User.model.js';
import bcrypt from 'bcryptjs';

export const getUserData = async (req, res) => {
    try {
        const { uid } = req;

        const user = await User.findOne({ uid }).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found', isError: true });
        }
                
        res.status(200).json({ user, message: 'User data fetched successfully', isError: false });

    }
    catch (error) {
        console.error('Error fetching user data:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
}

export const updateUserData = async (req, res) => {
    try {
        const { uid } = req;
        const { fullName, role, status } = req.body;

        const user = await User.findOneAndUpdate(
            { uid },
            { fullName, role, status },
            { returnDocument: 'after' }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found', isError: true });
        }

        res.status(200).json({ user, message: 'User data updated successfully', isError: false });

    }
    catch (error) {
        console.error('Error updating user data:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
}

export const changePassword = async (req, res) => {
    try {
        const { uid } = req;

        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Current password and new password are required', isError: true });
        }

        const user = await User.findOne({ uid });

        if (!user) {
            return res.status(404).json({ message: 'User not found', isError: true });
        }
        
        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({ message: 'Current password is incorrect', isError: true });
        }
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        const updatedUser = await User.findOneAndUpdate(
            { uid },
            { password: hashedPassword },
            { returnDocument: 'after' }
        ).select('-password');
        
        res.status(200).json({ message: 'Password changed successfully', isError: false });

    }
    catch (error) {
        console.error('Error changing password:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
}

export const changeEmail = async (req, res) => {
    try {
        const { uid } = req;

        const { newEmail } = req.body;

        if (!newEmail) {
            return res.status(400).json({ message: 'New email is required', isError: true });
        }

        const user = await User.findOneAndUpdate(
            { uid },
            { email: newEmail },
            { returnDocument: 'after' }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found', isError: true });
        }

        res.status(200).json({ user, message: 'Email changed successfully', isError: false });

    }
    catch (error) {
        console.error('Error changing email:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
}


export const deleteUser = async (req, res) => {
    try {
        const { uid } = req;

        const user = await User.findOneAndDelete({ uid });

        if (!user) {
            return res.status(404).json({ message: 'User not found', isError: true });
        }

        res.status(200).json({ message: 'User deleted successfully', isError: false });

    }
    catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
}

export const updateUserBySuperAdmin = async (req, res) => {
    try {
        const { uid } = req;
        const adminUser = await User.findOne({ uid });

        if (!adminUser || adminUser.role !== 'superAdmin') {
            return res.status(403).json({ message: 'Access denied', isError: true });
        }

        const { uid: targetUid, fullName, email, role, status } = req.body;

        if (!targetUid) {
            return res.status(400).json({ message: 'User id is required', isError: true });
        }

        const updateData = {};

        if (fullName !== undefined) updateData.fullName = fullName.trim();
        if (email !== undefined) updateData.email = email.trim();
        if (role !== undefined) updateData.role = role;
        if (status !== undefined) updateData.status = status;

        const updatedUser = await User.findOneAndUpdate(
            { uid: targetUid },
            updateData,
            { returnDocument: 'after', runValidators: true }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found', isError: true });
        }

        res.status(200).json({ user: updatedUser, message: 'User updated successfully', isError: false });
    } catch (error) {
        if (error?.code === 11000) {
            return res.status(400).json({ message: 'Email already exists', isError: true });
        }

        console.error('Error updating user by super admin:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
}


export const getAllUsers = async (req, res) => {
    try {

        const { uid } = req;
        
        const user = await User.findOne({ uid });

        if (!user || user.role !== 'superAdmin') {
            return res.status(403).json({ message: 'Access denied', isError: true });
        }
                
        const users = await User.find().select('-password');
        res.status(200).json({ users, message: 'Users fetched successfully', isError: false });

    } catch (error) {
        console.error('Error fetching all users:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
};

export const deleteUserBySuperAdmin = async (req, res) => {
    try {
        const { uid } = req;
        
        const user = await User.findOne({ uid });
        
        if (!user || user.role !== 'superAdmin') {
            return res.status(403).json({ message: 'Access denied', isError: true });
        }
        
        const userId = req.params?.userId;

        if (!userId) {
            return res.status(400).json({ message: 'User id is required', isError: true });
        }

        const userToDelete = await User.findOne({ uid: userId });

        if (!userToDelete) {
            return res.status(404).json({ message: 'User not found', isError: true });
        }

        await User.findOneAndDelete({ uid: userId });
        res.status(200).json({ message: 'User deleted successfully', isError: false });
    } catch (error) {
        console.error('Error deleting user by super admin:', error);
        res.status(500).json({ message: 'Server error', isError: true });
    }
};
