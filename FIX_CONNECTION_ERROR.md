# 🔧 Fix Connection Error - Step by Step

## The Problem
You're seeing **"Network error"** or **"Cannot connect to server"** because the **backend server is not running**.

## ✅ Solution (Follow These Steps)

### Step 1: Open Terminal/PowerShell

Press `Win + X` and select "Windows PowerShell" or "Terminal"

### Step 2: Navigate to Backend Folder

```powershell
cd C:\Users\hp\OneDrive\Desktop\healthsphere\backend
```

### Step 3: Check/Create .env File

Make sure you have a `.env` file in the `backend` folder with:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/healthsphere
JWT_SECRET=healthsphere-super-secret-jwt-key-2024
JWT_EXPIRES_IN=90d
```

**To create it:**
```powershell
# In the backend folder, run:
@"
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/healthsphere
JWT_SECRET=healthsphere-super-secret-jwt-key-2024
JWT_EXPIRES_IN=90d
"@ | Out-File -FilePath .env -Encoding utf8
```

### Step 4: Install Dependencies (if not done)

```powershell
npm install
```

### Step 5: Start Backend Server

```powershell
npm run dev
```

**You MUST see these messages:**
```
✅ Connected to MongoDB
🚀 Server is running on port 5000
```

**⚠️ IMPORTANT:** Keep this terminal window open! Don't close it.

### Step 6: Verify Backend is Running

Open a browser and go to: **http://localhost:5000**

You should see:
```json
{"status":"success","message":"Welcome to HealthSphere API"}
```

If you see this, backend is working! ✅

### Step 7: Start Frontend (New Terminal)

Open a **NEW** terminal window (keep backend running):

```powershell
cd C:\Users\hp\OneDrive\Desktop\healthsphere\frontend
npm start
```

### Step 8: Test Signup

1. Browser should open to `http://localhost:3000`
2. Go to Register page
3. Fill the form and sign up
4. Should work now! 🎉

---

## 🚨 Common Issues

### Issue 1: MongoDB Not Running

**Error:** `❌ MongoDB connection error`

**Solution:**
- Install MongoDB: https://www.mongodb.com/try/download/community
- Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas
- Update `MONGODB_URI` in `.env` if using Atlas

### Issue 2: Port 5000 Already in Use

**Error:** `Port 5000 is already in use`

**Solution:**
```powershell
# Find what's using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with the number from above)
taskkill /PID <PID> /F

# Or change PORT in .env to 5001
```

### Issue 3: JWT_SECRET Error

**Error:** `JWT_SECRET is not defined`

**Solution:** Make sure `.env` file exists in `backend` folder with `JWT_SECRET=...`

---

## 📋 Quick Checklist

Before trying to sign up, verify:

- [ ] Backend terminal shows: `🚀 Server is running on port 5000`
- [ ] Can access `http://localhost:5000` in browser
- [ ] Frontend is running on `http://localhost:3000`
- [ ] MongoDB is installed and running (or using cloud)
- [ ] `.env` file exists in `backend` folder

---

## 🎯 Still Having Issues?

1. **Check backend terminal** - Look for error messages
2. **Check browser console** (F12) - Look for network errors
3. **Verify both servers running:**
   - Backend: http://localhost:5000
   - Frontend: http://localhost:3000

---

## 💡 Pro Tip

Use the batch file I created:
```powershell
cd backend
.\start-server.bat
```

This will automatically check everything and start the server!

