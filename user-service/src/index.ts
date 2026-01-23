// user-service/src/index.ts
import express, { Request, Response } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import UserModel from './models/user-model';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());


mongoose.connect('mongodb://127.0.0.1:27017/auth_db')
  .then(() => console.log('👤 User Service connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));


app.get('/', async (req: Request, res: Response) => {
  try {
    const users = await UserModel.find().select('-password');
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.get('/profile', async (req: Request, res: Response) => {
  const userId = req.headers['x-user-id'];

  if (!userId) return res.status(400).json({ error: 'No user ID provided' });

  try {
    const user = await UserModel.findById(userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});


app.listen(PORT, () => {
  console.log(`👤 User service running on port ${PORT}`);
});