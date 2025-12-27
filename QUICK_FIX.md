# 🚨 QUICK FIX - If Signup/Login Still Not Working

## Step 1: Restart Backend Server
The backend server needs to be restarted after configuration changes.

1. **Stop the current backend server:**
   - Find the terminal running the backend
   - Press `Ctrl + C` to stop it

2. **Start it again:**
   ```powershell
   cd backend
   npm run dev
   ```

   You should see:
   ```
   ✅ Connected to MongoDB
   🚀 Server is running on port 5000
   ```

## Step 2: Check Browser Console
1. Open your browser (Chrome/Firefox)
2. Press `F12` to open Developer Tools
3. Go to **Console** tab
4. Try to sign up again
5. Look for any red error messages
6. **Copy and share those errors with me**

## Step 3: Check Network Tab
1. In Developer Tools, go to **Network** tab
2. Try to sign up again
3. Look for the request to `/api/v1/auth/signup`
4. Click on it and check:
   - **Status Code** (should be 201 for success, 400 for validation error)
   - **Response** tab (see what the server returned)

## Step 4: Verify Backend is Running
Open a new terminal and run:
```powershell
curl http://localhost:5000
```

Should return: `{"status":"success","message":"Welcome to HealthSphere API"}`

## Step 5: Test Signup Directly
```powershell
$body = @{
    name="Test User"
    email="test@example.com"
    password="test12345"
    passwordConfirm="test12345"
    role="patient"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/v1/auth/signup" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing
```

If this works but the frontend doesn't, it's a CORS or frontend issue.

## Common Issues:

### Issue 1: "Cannot connect to server"
- **Solution:** Backend server is not running. Start it with `cd backend && npm run dev`

### Issue 2: "Network error"
- **Solution:** Check if port 5000 is being used: `netstat -ano | findstr :5000`
- If nothing shows, backend is not running

### Issue 3: CORS Error in Browser Console
- **Solution:** Restart backend server after CORS changes

### Issue 4: Validation Error
- Check the error message - it will tell you what's wrong (email format, password length, etc.)

## Still Not Working?
Share:
1. Browser console errors (F12 → Console tab)
2. Network tab details (F12 → Network → click on the failed request)
3. Backend terminal output (any errors shown?)

