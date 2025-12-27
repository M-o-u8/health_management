require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const ambulanceRoutes = require('./routes/ambulanceRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const reportRoutes = require('./routes/reportRoutes');
const searchRoutes = require('./routes/searchRoutes');
const availabilityRoutes = require('./routes/availabilityRoutes');

// Import error handlers
const AppError = require('./utils/appError');
const globalErrorHandler = require('./controllers/errorController');

// Initialize express app
const app = express();

// Middleware
// CORS configuration - allow requests from frontend (3000 & 3001, localhost & 127.0.0.1)
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser tools (like curl / Postman) with no origin
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Authorization'],
  })
);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.get('/', (req, res) => {
  res.json({ 
    status: 'success',
    message: 'Welcome to HealthSphere API',
    documentation: 'Coming soon...'
  });
});

// Database connection check middleware
const checkDBConnection = require('./middleware/checkDBConnection');

// API routes
// Note: Auth routes don't need DB check (signup/login can work with retry)
app.use('/api/v1/auth', authRoutes);
// Other routes need DB connection
app.use('/api/v1/users', checkDBConnection, userRoutes);
app.use('/api/v1/appointments', checkDBConnection, appointmentRoutes);
app.use('/api/v1/prescriptions', checkDBConnection, prescriptionRoutes);
app.use('/api/v1/payments', checkDBConnection, paymentRoutes);
app.use('/api/v1/ambulance', checkDBConnection, ambulanceRoutes);
app.use('/api/v1/analytics', checkDBConnection, analyticsRoutes);
app.use('/api/v1/notifications', checkDBConnection, notificationRoutes);
app.use('/api/v1/reports', checkDBConnection, reportRoutes);
app.use('/api/v1/search', checkDBConnection, searchRoutes);
app.use('/api/v1/availability', checkDBConnection, availabilityRoutes);

// Handle unhandled routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global error handling middleware
app.use(globalErrorHandler);

// Database connection
const PORT = process.env.PORT || 5000;
const DB = process.env.MONGODB_URI || 'mongodb://localhost:27017/healthsphere';

// Improved MongoDB connection with better error handling
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(DB, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });
    
    console.log('✅ Connected to MongoDB');
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`📍 Host: ${conn.connection.host}`);
    
    return conn;
  } catch (error) {
    console.error('\n❌ MongoDB Connection Error:');
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    if (error.name === 'MongooseServerSelectionError') {
      console.error('⚠️  MongoDB server is not running!');
      console.error('\n📋 Solutions:');
      console.error('   1. Install MongoDB: https://www.mongodb.com/try/download/community');
      console.error('   2. Start MongoDB service (Windows):');
      console.error('      - Open Services (Win+R, type: services.msc)');
      console.error('      - Find "MongoDB" service and start it');
      console.error('   3. Or use MongoDB Atlas (Cloud - Free):');
      console.error('      - Sign up at: https://www.mongodb.com/cloud/atlas');
      console.error('      - Create a cluster and get connection string');
      console.error('      - Update MONGODB_URI in .env file');
      console.error('\n💡 Quick Fix (Windows):');
      console.error('   Run: net start MongoDB');
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    } else {
      console.error('Error:', error.message);
    }
    
    console.error('\n⏳ Retrying connection in 5 seconds...\n');
    
    // Retry connection after 5 seconds
    setTimeout(() => {
      connectDB();
    }, 5000);
    
    return null;
  }
};

// Start server
const startServer = () => {
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`🌐 API URL: http://localhost:${PORT}/api/v1`);
    console.log(`📝 Health Check: http://localhost:${PORT}`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION! 💥 Shutting down...');
    console.error(err.name, err.message);
    server.close(() => {
      process.exit(1);
    });
  });
  
  return server;
};

// Start server immediately, MongoDB will retry connection
// This allows the server to be accessible even if MongoDB is temporarily unavailable
startServer();

// Connect to database (will retry if fails)
connectDB();

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

module.exports = app;
