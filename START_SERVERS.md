# How to Start the HealthSphere Application

## Backend Server (MUST RUN FIRST)

1. Open a terminal/command prompt
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```

3. Make sure you have a `.env` file with the following variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/healthsphere
   JWT_SECRET=your-super-secret-jwt-key-change-this
   JWT_EXPIRES_IN=90d
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

   You should see:
   ```
   ✅ Connected to MongoDB
   🚀 Server is running on port 5000
   ```

## Frontend Server

1. Open a NEW terminal/command prompt (keep backend running)
2. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

3. Start the frontend server:
   ```bash
   npm start
   ```

   The browser should automatically open to `http://localhost:3000`

## Troubleshooting

### "Network error" when signing up
- **Solution**: Make sure the backend server is running on port 5000
- Check: Open `http://localhost:5000` in your browser - you should see a JSON response

### MongoDB connection error
- **Solution**: Make sure MongoDB is installed and running
- For Windows: Check if MongoDB service is running in Services
- For Mac/Linux: Run `mongod` in a separate terminal

### Port already in use
- **Solution**: Either stop the process using the port, or change the PORT in `.env` file

