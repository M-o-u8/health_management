# 🗄️ MongoDB Setup Guide

## The Error You're Seeing

```
❌ MongoDB connection error: connect ECONNREFUSED 127.0.0.1:27017
```

This means **MongoDB is not running** on your computer.

---

## ✅ Solution Options

### Option 1: Install and Run MongoDB Locally (Recommended for Development)

#### Step 1: Download MongoDB
1. Go to: https://www.mongodb.com/try/download/community
2. Select:
   - Version: Latest (7.0 or 6.0)
   - Platform: Windows
   - Package: MSI
3. Click "Download"

#### Step 2: Install MongoDB
1. Run the downloaded `.msi` file
2. Choose "Complete" installation
3. **Important:** Check "Install MongoDB as a Service"
4. Check "Install MongoDB Compass" (GUI tool - optional but helpful)
5. Click "Install"

#### Step 3: Start MongoDB Service

**Method A: Using Services (Easiest)**
1. Press `Win + R`
2. Type: `services.msc` and press Enter
3. Find "MongoDB" in the list
4. Right-click → "Start"
5. Set it to "Automatic" (right-click → Properties → Startup type: Automatic)

**Method B: Using Command Prompt (Run as Administrator)**
```powershell
net start MongoDB
```

**Method C: Using PowerShell (Run as Administrator)**
```powershell
Start-Service MongoDB
```

#### Step 4: Verify MongoDB is Running
```powershell
# Check if MongoDB is running
Get-Service MongoDB
```

Should show: `Status: Running`

#### Step 5: Test Connection
```powershell
# Try connecting (optional)
mongosh
```

If it connects, you'll see: `Current Mongosh Log ID: ...`

---

### Option 2: Use MongoDB Atlas (Cloud - FREE) ⭐ EASIEST

This is the **easiest option** - no installation needed!

#### Step 1: Create Free Account
1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up with your email (free tier available)

#### Step 2: Create a Cluster
1. Click "Build a Database"
2. Choose "FREE" (M0) tier
3. Select a cloud provider (AWS, Google Cloud, or Azure)
4. Choose a region closest to you
5. Click "Create"

#### Step 3: Create Database User
1. Go to "Database Access" (left sidebar)
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Enter username and password (save these!)
5. Set privileges: "Atlas admin" or "Read and write to any database"
6. Click "Add User"

#### Step 4: Whitelist Your IP
1. Go to "Network Access" (left sidebar)
2. Click "Add IP Address"
3. Click "Add Current IP Address" (or "Allow Access from Anywhere" for development)
4. Click "Confirm"

#### Step 5: Get Connection String
1. Go to "Database" (left sidebar)
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string (looks like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/`)
5. Replace `<password>` with your database user password
6. Add database name at the end: `?retryWrites=true&w=majority&appName=healthsphere`

**Example:**
```
mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/healthsphere?retryWrites=true&w=majority
```

#### Step 6: Update .env File
In `backend/.env`, update:
```env
MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.xxxxx.mongodb.net/healthsphere?retryWrites=true&w=majority
```

---

## 🔧 Quick Fix Commands

### Check if MongoDB is Running
```powershell
Get-Service MongoDB
```

### Start MongoDB (Run as Administrator)
```powershell
net start MongoDB
```

### Stop MongoDB (Run as Administrator)
```powershell
net stop MongoDB
```

### Check MongoDB Port
```powershell
netstat -ano | findstr :27017
```

---

## ✅ Verify Setup

After setting up MongoDB, restart your backend server:

```powershell
cd backend
npm run dev
```

You should see:
```
✅ Connected to MongoDB
📊 Database: healthsphere
📍 Host: localhost:27017
🚀 Server is running on port 5000
```

---

## 🆘 Still Having Issues?

### Issue: "MongoDB service not found"
**Solution:** MongoDB is not installed. Follow Option 1 above.

### Issue: "Access denied" when starting service
**Solution:** Run PowerShell/Command Prompt as Administrator

### Issue: Port 27017 already in use
**Solution:** 
```powershell
# Find what's using the port
netstat -ano | findstr :27017
# Kill the process (replace PID)
taskkill /PID <PID> /F
```

### Issue: Can't connect to MongoDB Atlas
**Solution:**
- Check IP whitelist includes your current IP
- Verify username/password in connection string
- Make sure cluster is running (not paused)

---

## 💡 Recommendation

For **development/learning**: Use **MongoDB Atlas (Option 2)** - it's free, no installation needed, and works immediately!

For **production**: Use local MongoDB or MongoDB Atlas paid tier.

