# 🔍 Connection Test Guide

## Backend is Working! ✅
I've verified:
- ✅ Backend server is running on port 5000
- ✅ API endpoint `/api/v1/auth/signup` is working
- ✅ CORS is properly configured
- ✅ Test signup succeeded (Status 201)

## What to Check Now:

### 1. Open Browser Developer Tools
Press `F12` in your browser and check:

**Console Tab:**
- Look for any red error messages
- Common errors:
  - `Network Error` → Backend not running
  - `CORS policy` → CORS issue (but we fixed this)
  - `400 Bad Request` → Validation error (check the error message)
  - `500 Internal Server Error` → Server error

**Network Tab:**
1. Clear the network log (trash icon)
2. Try to sign up
3. Find the request to `signup`
4. Click on it
5. Check:
   - **Status Code**: 
     - `201` = Success ✅
     - `400` = Validation error (check Response tab)
     - `500` = Server error
     - `Network Error` = Can't reach backend
   - **Response Tab**: See what the server returned

### 2. Restart Backend Server
The server might need a restart to pick up changes:

1. **Stop backend**: Press `Ctrl+C` in the backend terminal
2. **Start again**:
   ```powershell
   cd backend
   npm run dev
   ```

### 3. Clear Browser Cache
Sometimes old errors are cached:

1. Press `Ctrl+Shift+Delete`
2. Select "Cached images and files"
3. Click "Clear data"
4. Refresh the page (`Ctrl+F5`)

### 4. Test Direct API Call
Open browser console (F12) and paste:

```javascript
fetch('http://localhost:5000/api/v1/auth/signup', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'Test User',
    email: 'test@example.com',
    password: 'test12345',
    passwordConfirm: 'test12345',
    role: 'patient'
  })
})
.then(res => res.json())
.then(data => console.log('Success:', data))
.catch(err => console.error('Error:', err));
```

**If this works** → Frontend code issue
**If this fails** → Backend/Network issue

### 5. Check Frontend API URL
Make sure frontend is using correct API URL:

1. Open `frontend/src/services/api.js`
2. Check line 3: Should be `http://localhost:5000/api/v1`
3. Or create `frontend/.env` with:
   ```
   REACT_APP_API_URL=http://localhost:5000/api/v1
   ```

## Most Likely Issues:

### Issue A: Backend Not Running
**Symptom**: "Cannot connect to server" error
**Fix**: 
```powershell
cd backend
npm run dev
```

### Issue B: Validation Error
**Symptom**: Error message about email/phone/password
**Fix**: Check the error message and fix the input

### Issue C: MongoDB Not Connected
**Symptom**: "MongoDB connection error" in backend terminal
**Fix**: 
- Start MongoDB: `net start MongoDB` (as Admin)
- Or use MongoDB Atlas (cloud)

## Share This Information:
When reporting the issue, please share:

1. **Browser Console Errors** (F12 → Console → Copy errors)
2. **Network Request Details** (F12 → Network → Click failed request → Share Status & Response)
3. **Backend Terminal Output** (Any errors shown?)
4. **What exactly happens** when you try to sign up?

