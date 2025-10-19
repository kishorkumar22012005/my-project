const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/loginDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.log(err));

// Schema
const UserSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  approved: { type: Boolean, default: false } // New field for approval
});

const User = mongoose.model('User', UserSchema);

// Register API
app.post('/register', async (req, res) => {
  const { userId, password } = req.body;
  if (!userId || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const userExists = await User.findOne({ userId });
  if (userExists) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = new User({ userId, password: hashedPassword });
  await newUser.save();

  res.json({ message: 'Registration request sent! Waiting for admin approval.' });
});

// Login API
app.post('/login', async (req, res) => {
  const { userId, password } = req.body;
  if (!userId || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const user = await User.findOne({ userId });
  if (!user) {
    return res.status(400).json({ message: 'User not found' });
  }

  if (!user.approved) {
    return res.status(403).json({ message: 'Your account is not yet approved by the admin.' });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid password' });
  }

  res.json({ message: 'Login successful!' });
});

// Admin – Get all pending users
app.get('/admin/pending', async (req, res) => {
  const pendingUsers = await User.find({ approved: false });
  res.json(pendingUsers);
});

// Admin – Approve a user
app.post('/admin/approve', async (req, res) => {
  const { userId } = req.body;
  const user = await User.findOne({ userId });
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.approved = true;
  await user.save();
  res.json({ message: `${userId} has been approved successfully!` });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
