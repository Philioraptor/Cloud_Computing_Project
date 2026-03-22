const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const multer = require('multer');
const connectDB = require('./config/db');
const { connectCloudinary } = require('./config/cloudinary');
const { connectPinecone } = require('./config/pinecone');

// Load env vars
dotenv.config();

// Connect to Database
connectDB();

// Connect to Cloudinary
connectCloudinary();

// Connect to Pinecone
connectPinecone();

const app = express();

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://cloud-computing-project-three.vercel.app'
  ],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/notes', require('./routes/noteRoutes'));

// Basic route
app.get('/', (req, res) => {
  res.send('AI Notes Locker API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size exceeds the 10MB limit.' });
    }

    return res.status(400).json({ message: err.message || 'Upload failed.' });
  }

  if (err.statusCode) {
    return res.status(400).json({
      message: err.message,
    });
  }

  res.status(500).json({
    message: err.message || 'Something broke on the server!',
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
