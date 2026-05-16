import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import authRouter from './routes/auth.routes.js';
import userRouter from './routes/user.routes.js';
import config from './config/config.js';
import productRouter from './routes/product.routes.js';
import orderRouter from './routes/order.routes.js';


const app = express();

// Middleware
app.use(cors(
    {
        origin: config.CORS_ORIGIN,
        credentials: true
    }
));
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send('Welcome to the E-Store API');
});


app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/product', productRouter);
app.use('/api/order', orderRouter);



export default app;