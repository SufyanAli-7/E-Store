import { Router } from 'express';
import { changeEmail, changePassword, deleteUser, deleteUserBySuperAdmin, getAllUsers, getUserData, updateUserBySuperAdmin, updateUserData } from '../controllers/user.controller.js';
import verifyToken from '../middlewares/auth.middleware.js';

const userRouter = Router();

userRouter.get('/data', verifyToken, getUserData);
userRouter.patch('/update-user', verifyToken, updateUserData);
userRouter.patch('/change-password', verifyToken, changePassword);
userRouter.patch('/change-email', verifyToken, changeEmail);
userRouter.delete('/delete-user', verifyToken, deleteUser);
userRouter.get('/all-users', verifyToken, getAllUsers);

userRouter.patch('/update-user-by-superAdmin', verifyToken, updateUserBySuperAdmin);

userRouter.delete('/delete-user-by-superAdmin/:userId', verifyToken, deleteUserBySuperAdmin);


export default userRouter;