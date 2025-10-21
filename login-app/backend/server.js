const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
const crypto = require('crypto'); // For generating tokens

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

// ------------------------------------------
// 1. User Schema (Only for APPROVED/ACTIVE users)
// ------------------------------------------
const UserSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', UserSchema);


// ------------------------------------------
// 2. Customer Request Schema (For PENDING registrations)
// ------------------------------------------
const RequestSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'COMPLETED', 'REJECTED'], default: 'PENDING' },
  // Token for the front-end to complete registration
  registrationToken: { type: String, unique: true, sparse: true }, 
  tokenExpiry: { type: Date, sparse: true },
  requestedAt: { type: Date, default: Date.now }
});

const CustomerRequest = mongoose.model('CustomerRequest', RequestSchema);


// ------------------------------------------
// API Endpoints
// ------------------------------------------

// 1. Initial Customer Request (Replaces the old /register)
app.post('/request-access', async (req, res) => {
  const { email, name } = req.body;
  if (!email || !name) {
    return res.status(400).json({ message: 'Name and Email are required' });
  }

  // Check if a request (or completed registration) already exists
  const existingRequest = await CustomerRequest.findOne({ email });
  if (existingRequest && existingRequest.status !== 'REJECTED') {
    return res.status(400).json({ message: 'A request for this email is already pending or complete.' });
  }

  try {
    const newRequest = new CustomerRequest({ email, name, status: 'PENDING' });
    await newRequest.save();
    res.json({ message: 'Registration request submitted! An owner will review it shortly.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error submitting request.' });
  }
});

// 2. Admin – Get all pending users
app.get('/admin/pending', async (req, res) => {
  // Only show PENDING and APPROVED requests (APPROVED means token sent, registration not finalized)
  const pendingRequests = await CustomerRequest.find({ status: { $in: ['PENDING', 'APPROVED'] } }).sort({ requestedAt: 1 });
  res.json(pendingRequests);
});

// 3. Admin – Approve a request (Generates a unique token)
app.post('/admin/approve', async (req, res) => {
  const { requestId } = req.body;
  
  const request = await CustomerRequest.findById(requestId);
  if (!request || request.status !== 'PENDING') {
    return res.status(404).json({ message: 'Request not found or already processed.' });
  }

  // Generate a secure, time-limited token
  const token = crypto.randomBytes(32).toString('hex');
  const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours expiry

  request.registrationToken = token;
  request.tokenExpiry = tokenExpiry;
  request.status = 'APPROVED'; // Marks request as approved, waiting for final registration
  await request.save();

  // --- In a real application, you would send an email here ---
  // const registrationLink = `http://your-frontend-domain.com/register/${token}`;
  // sendEmail(request.email, 'Your Registration Link', `Click here to complete registration: ${registrationLink}`);
  // -------------------------------------------------------------

  res.json({ message: `Access approved. Token generated and (simulated) sent to ${request.email}.`, token });
});

// 4. Validate Token and Complete Registration (The new /register endpoint)
app.post('/register', async (req, res) => {
  const { token, userId, password } = req.body;
  if (!token || !userId || !password) {
    return res.status(400).json({ message: 'Token, User ID, and Password are required.' });
  }

  // Find the request using the token
  const request = await CustomerRequest.findOne({ registrationToken: token });

  if (!request || request.status !== 'APPROVED' || request.tokenExpiry < new Date()) {
    return res.status(403).json({ message: 'Invalid, expired, or used registration link.' });
  }
  
  // Check if User ID is already taken by a completed account
  const userExists = await User.findOne({ userId });
  if (userExists) {
      return res.status(400).json({ message: 'User ID already taken.' });
  }

  try {
    // 1. Create the final User account
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ userId, password: hashedPassword });
    await newUser.save();

    // 2. Update the request status to COMPLETED
    request.status = 'COMPLETED';
    request.registrationToken = undefined; // Clear token after use
    request.tokenExpiry = undefined;
    await request.save();

    res.json({ message: 'Registration complete! You can now log in.' });
  } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Error completing registration.' });
  }
});

// 5. Login API (Stays similar, but checks the new User collection)
app.post('/login', async (req, res) => {
  const { userId, password } = req.body;
  if (!userId || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const user = await User.findOne({ userId });
  if (!user) {
    // Check if the user is stuck in a pending request state
    const request = await CustomerRequest.findOne({ email: userId }); // Assuming userId is email for simplicity here
    if (request && (request.status === 'PENDING' || request.status === 'APPROVED')) {
         return res.status(403).json({ message: 'Your account is pending or has a waiting link.' });
    }
    return res.status(400).json({ message: 'User not found. Please register.' });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid password' });
  }

  res.json({ message: 'Login successful!' });
});

// Optional: Admin – Reject a request
app.post('/admin/reject', async (req, res) => {
  const { requestId } = req.body;
  
  const request = await CustomerRequest.findById(requestId);
  if (!request || request.status !== 'PENDING') {
    return res.status(404).json({ message: 'Request not found or already processed.' });
  }

  request.status = 'REJECTED';
  await request.save();
  // Optional: Send rejection email
  res.json({ message: `${request.email} request has been rejected.` });
});


const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));