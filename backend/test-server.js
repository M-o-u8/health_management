// Quick test script to verify server setup
require('dotenv').config();
const mongoose = require('mongoose');

console.log('🔍 Testing Server Configuration...\n');

// Check environment variables
console.log('📋 Environment Variables:');
console.log('  PORT:', process.env.PORT || '5000 (default)');
console.log('  NODE_ENV:', process.env.NODE_ENV || 'not set');
console.log('  MONGODB_URI:', process.env.MONGODB_URI ? '✅ Set' : '❌ Not set');
console.log('  JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Not set');
console.log('  JWT_EXPIRES_IN:', process.env.JWT_EXPIRES_IN || 'not set');
console.log('');

// Test MongoDB connection
if (process.env.MONGODB_URI) {
  console.log('🔌 Testing MongoDB Connection...');
  mongoose
    .connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    })
    .then(() => {
      console.log('✅ MongoDB connection successful!');
      console.log('📊 Database:', mongoose.connection.name);
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ MongoDB connection failed:');
      console.error('   Error:', err.message);
      console.error('\n💡 Solutions:');
      console.error('   1. Start MongoDB: net start MongoDB (as Admin)');
      console.error('   2. Or use MongoDB Atlas (cloud)');
      process.exit(1);
    });
} else {
  console.log('⚠️  MONGODB_URI not set in .env file');
  console.log('   Create backend/.env with MONGODB_URI');
  process.exit(1);
}

