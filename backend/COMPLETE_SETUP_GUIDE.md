# 🚀 Complete Setup Guide - HealthSphere

## ⚠️ CRITICAL: Backend Server Must Run First!

The "Cannot connect to server" error means the **backend server is not running**.

---

## 📋 Step-by-Step Setup

### Step 1: Start MongoDB

**Option A: Use MongoDB Atlas (Cloud - EASIEST) ⭐ RECOMMENDED**

1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Create free account
3. Create a free cluster (M0)
4. Create database user (username + password)
5. Whitelist your IP (or "Allow Access from Anywhere" for dev)
6. Get connection string
7. Update `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/healthsphere?retryWrites=true&w=majority
   ```

**Option B: Install MongoDB Locally**

1. Download: https://www.mongodb.com/try/download/community
2. Install with "Install as Service" checked
3. Start service:
   ```powershell
   # Run as Administrator
   net start MongoDB
   ```

---

### Step 2: Create Backend .env File

Create `backend/.env` file:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/healthsphere
# OR for Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/healthsphere?retryWrites=true&w=majority
JWT_SECRET=healthsphere-super-secret-jwt-key-change-this-in-production-2024
JWT_EXPIRES_IN=90d
```

---

### Step 3: Start Backend Server

**Open Terminal/PowerShell:**

```powershell
cd C:\Users\hp\OneDrive\Desktop\healthsphere\backend
npm install
npm run dev
```

**You MUST see:**
```
✅ Connected to MongoDB
📊 Database: healthsphere
📍 Host: localhost:27017
🚀 Server is running on port 5000
🌐 API URL: http://localhost:5000/api/v1
```

**⚠️ KEEP THIS TERMINAL OPEN!** Don't close it.

---

### Step 4: Verify Backend is Running

Open browser: **http://localhost:5000**

Should see:
```json
{"status":"success","message":"Welcome to HealthSphere API"}
```

---

### Step 5: Start Frontend

**Open a NEW terminal** (keep backend running):

```powershell
cd C:\Users\hp\OneDrive\Desktop\healthsphere\frontend
npm install
npm start
```

Browser should open to `http://localhost:3000`

---

### Step 6: Test Signup

1. Go to Register page
2. Fill the form:
   - Name: Your name
   - Email: your.email@bracu.ac.bd (or any email)
   - Phone: +8801882069503 (optional)
   - Password: At least 8 characters
3. Click "Create Account"

Should work now! ✅

---

## 🔧 Troubleshooting

### Error: "Cannot connect to server"

**Cause:** Backend server is not running

**Fix:**
1. Check if backend terminal shows: `🚀 Server is running on port 5000`
2. If not, start backend: `cd backend && npm run dev`
3. Check MongoDB is running (if using local MongoDB)

### Error: "MongoDB connection error"

**Cause:** MongoDB is not running

**Fix:**
- **Local MongoDB:** `net start MongoDB` (as Administrator)
- **MongoDB Atlas:** Check connection string in `.env` file

### Error: Port 5000 already in use

**Fix:**
```powershell
# Find what's using port 5000
netstat -ano | findstr :5000
# Kill the process (replace PID)
taskkill /PID <PID> /F
```

---

## ✅ Verification Checklist

Before trying to sign up, verify:

- [ ] Backend terminal shows: `🚀 Server is running on port 5000`
- [ ] Can access `http://localhost:5000` in browser
- [ ] MongoDB is running (local) or Atlas connection works
- [ ] Frontend is running on `http://localhost:3000`
- [ ] `.env` file exists in `backend` folder with correct values

---

## 🎯 Quick Commands

```powershell
# Start MongoDB (if local, run as Admin)
net start MongoDB

# Start Backend
cd backend
npm run dev

# Start Frontend (new terminal)
cd frontend
npm start
```

---

## 💡 Pro Tips

1. **Use MongoDB Atlas** - No installation needed, works immediately
2. **Keep backend terminal open** - Server stops if you close it
3. **Check browser console (F12)** - See detailed error messages
4. **Check backend terminal** - See server logs and errors

---

## 🆘 Still Not Working?

1. **Check backend terminal** - Look for error messages
2. **Check browser console (F12)** - Look for network errors
3. **Verify both servers running:**
   - Backend: http://localhost:5000
   - Frontend: http://localhost:3000
4. **Restart both servers** - Sometimes helps

---

## 📞 Common Issues Summary

| Error | Cause | Solution |
|-------|-------|----------|
| "Cannot connect to server" | Backend not running | Start backend: `cd backend && npm run dev` |
| "MongoDB connection error" | MongoDB not running | Start MongoDB or use Atlas |
| "Port 5000 in use" | Another process using port | Kill process or change PORT |
| "JWT_SECRET error" | Missing .env file | Create .env with JWT_SECRET |

---

**The main issue is always: Backend server must be running before frontend can connect!**

