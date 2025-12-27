# 🚀 Quick Start Guide - HealthSphere

## ⚠️ IMPORTANT: Connection Error Fix

If you're seeing **"Network error"** or **"Cannot connect to server"**, it means the **backend server is not running**.

## Step-by-Step Setup

### 1️⃣ Start Backend Server (REQUIRED FIRST)

**Option A: Using the batch file (Windows)**
```bash
cd backend
start-server.bat
```

**Option B: Manual start**
```bash
cd backend
npm install
npm run dev
```

**You should see:**
```
✅ Connected to MongoDB
🚀 Server is running on port 5000
```

**⚠️ Keep this terminal window open!** The backend must stay running.

---

### 2️⃣ Verify Backend is Running

Open your browser and go to: `http://localhost:5000`

You should see:
```json
{
  "status": "success",
  "message": "Welcome to HealthSphere API"
}
```

If you see this, the backend is working! ✅

---

### 3️⃣ Start Frontend Server

**Open a NEW terminal window** (keep backend running in the first one)

```bash
cd frontend
npm install
npm start
```

The browser should automatically open to `http://localhost:3000`

---

## 🔧 Troubleshooting

### Problem: "Network error" when signing up/login

**Solution:** 
1. Check if backend is running on port 5000
2. Open `http://localhost:5000` in browser
3. If you see an error, the backend is not running
4. Start the backend server (see Step 1)

### Problem: MongoDB connection error

**Solution:**
- **Windows:** 
  - Check if MongoDB service is running in Services (search "Services" in Windows)
  - Or install MongoDB from https://www.mongodb.com/try/download/community
  
- **Alternative:** Use MongoDB Atlas (cloud) - update `MONGODB_URI` in `.env`

### Problem: Port 5000 already in use

**Solution:**
1. Find what's using port 5000:
   ```powershell
   netstat -ano | findstr :5000
   ```
2. Kill the process or change PORT in `.env` file

### Problem: JWT_SECRET error

**Solution:**
- Make sure `.env` file exists in `backend` folder
- Add this line: `JWT_SECRET=your-super-secret-key-here`

---

## 📝 Environment Variables

Create `backend/.env` file with:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/healthsphere
JWT_SECRET=healthsphere-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=90d
```

---

## ✅ Success Checklist

- [ ] Backend server running on port 5000
- [ ] Can access `http://localhost:5000` in browser
- [ ] MongoDB is running (or using cloud MongoDB)
- [ ] Frontend server running on port 3000
- [ ] No "Network error" messages

---

## 🎯 Test Signup

Once both servers are running:

1. Go to `http://localhost:3000/register`
2. Fill in the form:
   - Name: Your name
   - Email: your.email@bracu.ac.bd (or any email)
   - Phone: +8801882069503 (optional)
   - Password: At least 8 characters
3. Click "Create Account"

If successful, you'll be redirected to the dashboard! 🎉

---

## Need Help?

1. Check browser console (F12) for errors
2. Check backend terminal for error messages
3. Verify both servers are running
4. Check MongoDB is running

