// user-service/src/index.ts
import express, { Request, Response } from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());


declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

const users = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'user' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'admin' }
];

app.get('/users', (req : Request, res : Response) => {
  res.json({ users });
});

app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

app.get('/profile', (req, res) => {
  const user = users.find(u => u.id === parseInt(req?.user?.id));
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

app.get('/stats', (req, res) => {
  res.json({
    total: users.length,
    active: users.filter(u => u.role === 'user').length,
    admins: users.filter(u => u.role === 'admin').length
  });
});

app.listen(PORT, () => {
  console.log(`👤 User service running on port ${PORT}`);
});