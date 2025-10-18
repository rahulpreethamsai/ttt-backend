import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB  from './utlis/dB.ts';
import authRoutes from './routes/authRoute.ts' 

const app = express();

dotenv.config();
connectDB();

app.use(cors())
app.use(express.json());

app.use('/api/auth', authRoutes)

const port = process.env.PORT || 3000;

app.listen(port , () => {
    console.log(`SHU SHU SERVER STARTED ON ${port}`)
});