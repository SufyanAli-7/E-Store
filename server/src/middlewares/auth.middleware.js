import jwt from 'jsonwebtoken';
import config from '../config/config.js';


 const verifyToken = (req, res, next) => {

    try {
        const { token } = req.cookies;

        if (!token) {
            return res.status(401).json({ message: 'Not Authorized Login again', isError: true });
        }

        const decoded = jwt.verify(token, config.JWT_SECRET);

        if (decoded.uid) {
            req.uid = decoded.uid;
            req.role = decoded.role;
        } else {
            return res.status(401).json({ message: 'Not Authorized Login again', isError: true });
        }

        next();

    }
        catch (error) {
        res.status(500).json({ message: error.message, isError: true });
    }

}    


export default verifyToken;
