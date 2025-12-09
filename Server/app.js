import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import eventRoutes from './routes/eventRoutes.js';
import hallRoutes from './routes/hallRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import userRoutes  from './routes/userRoutes.js';

dotenv.config();
connectDB();

const app = express();
app.use(cors());
// 🟢 הגדלת מגבלת JSON כדי לאפשר שליחת תמונה מקודדת (Base64)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
// app.use(express.json());

app.use('/api/events', eventRoutes);
app.use('/api/halls', hallRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/users',userRoutes );

app.get('/', (req, res) => {
    res.send('API is running...');
  });
  
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));