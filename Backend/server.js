const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
// Force dotenv to look directly in the current directory
require('dotenv').config({ path: __dirname + '/.env' });

const app = express();

// Standard middleware
app.use(express.json());
app.use(cors()); // FIXED: Added parentheses () to properly initialize the CORS middleware handler

// Connect to MongoDB Atlas via Environment Variables
if (!process.env.MONGODB_URI) {
  console.error('CRITICAL ERROR: MONGODB_URI is missing in your .env file!');
}

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Successfully connected to MongoDB Atlas! 🎉'))
  .catch(err => console.error('Database connection error:', err));

// Define User Schema Blueprint
const UserSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  displayName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  pincode: { type: String, required: true },
  state: { type: String, required: true },
  password: { type: String, required: true }
});

const User = mongoose.model('User', UserSchema);

// API Route: Sign Up (Saving Data to MongoDB)
app.post('/api/auth/signup', async (req, res) => {
  console.log('Signup Attempt Received:', req.body.email);
  try {
    const { password, email, ...otherDetails } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, error: "Email already registered" });
    }

    // Hash the password securely before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      email,
      password: hashedPassword,
      ...otherDetails
    });

    await newUser.save();
    res.status(201).json({ success: true, message: "Account created successfully!" });
  } catch (err) {
    console.error('Signup Error Details:', err);
    res.status(500).json({ success: false, error: "Server error during registration" });
  }
});

// API Route: Login (Fetching & Verifying Data from MongoDB)
app.post('/api/auth/login', async (req, res) => {
  console.log('Login Attempt Received:', req.body.email);
  try {
    const { email, password } = req.body;
    
    // Search for user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, error: "Invalid email or password" });
    }

    // Verify password match
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: "Invalid email or password" });
    }

    // Issue a secure session token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });
    
    res.json({
      success: true,
      token,
      user: { firstName: user.firstName, displayName: user.displayName }
    });
  } catch (err) {
    console.error('Login Error Details:', err);
    res.status(500).json({ success: false, error: "Server error during login" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running smoothly on port ${PORT}`);
});