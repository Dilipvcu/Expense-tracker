const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

let users = [];
let userExpenses = {}; // {userId: {expenses: [], idCounter: 1}}
let globalIdCounter = 1;

// Helper function to get current date in YYYY-MM-DD format
const getCurrentDate = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

const JWT_SECRET = 'your_jwt_secret_key'; // In production, use env var

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

app.post('/register', async (req, res) => {
  const { username, password } = req.body;

  // Check if user exists
  if (users.find(u => u.username === username)) {
    return res.status(400).json({ message: 'User already exists' });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  const userId = globalIdCounter++;
  const user = { id: userId, username, password: hashedPassword };

  users.push(user);

  // Initialize user expenses
  userExpenses[userId] = { expenses: [], idCounter: 1 };

  // Generate JWT
  const token = jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '1h' });

  res.json({ token, user: { id: userId, username } });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });

  res.json({ token, user: { id: user.id, username: user.username } });
});

app.get('/users/:userId/expenses', authenticateToken, (req, res) => {
  const userId = parseInt(req.params.userId);
  if (req.user.id !== userId) {
    return res.status(403).json({ message: 'Unauthorized' });
  }

  const userData = userExpenses[userId];
  res.json(userData ? userData.expenses : []);
});

app.post('/users/:userId/expenses', authenticateToken, (req, res) => {
  const userId = parseInt(req.params.userId);
  if (req.user.id !== userId) {
    return res.status(403).json({ message: 'Unauthorized' });
  }

  const { title, amount, category, type, date } = req.body;
  const userData = userExpenses[userId];
  if (!userData) {
    return res.status(404).json({ message: 'User not found' });
  }

  const newExpense = {
    id: userData.idCounter++,
    title,
    amount,
    category,
    type,
    date: date || getCurrentDate()
  };
  userData.expenses.push(newExpense);
  res.json(newExpense);
});

app.delete('/users/:userId/expenses/:id', authenticateToken, (req, res) => {
  const userId = parseInt(req.params.userId);
  const expenseId = parseInt(req.params.id);
  if (req.user.id !== userId) {
    return res.status(403).json({ message: 'Unauthorized' });
  }

  const userData = userExpenses[userId];
  if (!userData) {
    return res.status(404).json({ message: 'User not found' });
  }

  userData.expenses = userData.expenses.filter((expense) => expense.id !== expenseId);
  res.json({ message: 'Expense deleted' });
});

app.listen(5001, () => {
  console.log('Server running on port 5001');
});
