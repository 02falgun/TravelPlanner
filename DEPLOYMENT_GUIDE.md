# Production Deployment Guide

## Overview
This guide helps you deploy Travel Companion to production using Netlify (frontend) and a backend hosting service.

---

## Step 1: Prepare Frontend for Netlify

### 1.1 Install Netlify CLI
```bash
npm install -g netlify-cli
```

### 1.2 Update Environment Variables
Create production environment values:

**File: `.env.production`**
```
REACT_APP_API_URL=https://YOUR_BACKEND_URL/api/
REACT_APP_GOOGLE_MAPS_API_KEY=YOUR_PRODUCTION_KEY
REACT_APP_SOCKET_URL=https://YOUR_BACKEND_URL
```

### 1.3 Build Frontend
```bash
npm run build
```

This creates an optimized production build in the `build/` directory.

---

## Step 2: Deploy Backend (Choose One Option)

### Option A: Deploy to Railway (Recommended - Simple)

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Connect Your Repository**
   - Click "New Project"
   - Select "Deploy from GitHub"
   - Connect your repository
   - Select this project

3. **Configure Backend Service**
   - Railway will auto-detect it's a Node.js project
   - Go to Settings → Variables
   - Add environment variables:
     ```
     MONGODB_URI=mongodb+srv://kavtech2025_db_user:gO2hRH0VPZkLUxmh@kavtech-1.ur2hnsg.mongodb.net/?appName=KavTech-1
     DB_PASSWORD=gO2hRH0VPZkLUxmh
     BACKEND_PORT=8000
     FRONTEND_ORIGIN=https://YOUR_NETLIFY_DOMAIN
     FRONTEND_ORIGINS=https://YOUR_NETLIFY_DOMAIN
     JWT_ACCESS_SECRET=USE_STRONG_SECRET_HERE
     JWT_REFRESH_SECRET=USE_ANOTHER_STRONG_SECRET
     ACCESS_TOKEN_TTL=15m
     REFRESH_TOKEN_TTL=7d
     GOOGLE_CLIENT_ID=YOUR_OAUTH_CLIENT_ID
     ```

4. **Update package.json for Railway**
   - Ensure root `package.json` has build and start scripts for backend:
     ```json
     {
       "scripts": {
         "start": "node backend/src/server.js",
         "dev": "node backend/src/server.js"
       }
     }
     ```

5. **Deploy**
   - Railway auto-deploys on push
   - Get your backend URL from Railway dashboard (ends in `.up.railway.app`)

### Option B: Deploy to Heroku (More Setup Required)

1. **Create Heroku Account**
   - Go to [heroku.com](https://heroku.com)
   - Install [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli)

2. **Create an App**
   ```bash
   heroku apps:create your-travel-backend
   ```

3. **Add MongoDB and Secrets**
   ```bash
   heroku config:set MONGODB_URI="mongodb+srv://..." -a your-travel-backend
   heroku config:set JWT_ACCESS_SECRET="strong_secret" -a your-travel-backend
   heroku config:set FRONTEND_ORIGIN="https://your-netlify-domain" -a your-travel-backend
   ```

4. **Deploy**
   ```bash
   git push heroku main
   ```

### Option C: Deploy to Render (Free Tier Available)

1. Go to [render.com](https://render.com)
2. Create new "Web Service"
3. Connect your GitHub repo
4. Set environment variables in dashboard
5. Deploy

---

## Step 3: Deploy Frontend to Netlify

### 3.1 Login to Netlify
```bash
netlify login
```

### 3.2 Deploy Using Netlify CLI
```bash
netlify deploy --prod --dir=build
```

### 3.3 OR Deploy Using Netlify Dashboard

1. Go to [netlify.com](https://netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Connect your GitHub repository
4. Configure build settings:
   - **Build Command:** `npm run build`
   - **Publish Directory:** `build`

5. Set Environment Variables:
   - Go to Site Settings → Build & Deploy → Environment
   - Add variables:
     ```
     REACT_APP_API_URL=https://YOUR_BACKEND_URL/api/
     REACT_APP_GOOGLE_MAPS_API_KEY=YOUR_KEY
     REACT_APP_SOCKET_URL=https://YOUR_BACKEND_URL
     ```

6. Deploy!

---

## Step 4: Update Frontend with Backend URL

### 4.1 Get Your Backend URL
- From Railway: `https://your-service.up.railway.app`
- From Heroku: `https://your-travel-backend.herokuapp.com`
- From Render: `https://your-service.onrender.com`

### 4.2 Update Files

**Update `netlify.toml`:**
```toml
[context.production]
  environment = { REACT_APP_API_URL = "https://YOUR_BACKEND_URL/api/" }
```

**Update `.env.production`:**
```
REACT_APP_API_URL=https://YOUR_BACKEND_URL/api/
```

### 4.3 Update Backend CORS

Update `backend/src/app.js`:
```javascript
app.use(cors({
  origin: ['https://your-netlify-domain.netlify.app', 'https://yourdomain.com'],
  credentials: true
}));
```

---

## Step 5: Final Checks

### Verify Everything is Working

1. **Frontend URL:** `https://your-netlify-domain.netlify.app`
   - Should load without errors
   - Can see homepage, create trip, etc.

2. **Backend Connection:**
   - Open browser console (F12)
   - Go to Network tab
   - Try create a trip or search destinations
   - Should see successful API requests to your backend URL

3. **Test Key Features:**
   ```bash
   # Test API endpoints from command line
   curl https://YOUR_BACKEND_URL/api/destinations/
   curl https://YOUR_BACKEND_URL/api/trips/trips/
   ```

---

## Environment Variables Reference

### Frontend (Netlify)
| Variable | Purpose | Example |
|----------|---------|---------|
| `REACT_APP_API_URL` | Backend API endpoint | `https://api.example.com/api/` |
| `REACT_APP_GOOGLE_MAPS_API_KEY` | Maps functionality | Get from Google Cloud Console |
| `REACT_APP_SOCKET_URL` | Real-time socket connection | `https://api.example.com` |

### Backend (Railway/Heroku/Render)
| Variable | Purpose | Secret? |
|----------|---------|---------|
| `MONGODB_URI` | Database connection | ✅ Keep secret |
| `JWT_ACCESS_SECRET` | JWT signing key | ✅ Use strong random value |
| `JWT_REFRESH_SECRET` | Refresh token signing | ✅ Use strong random value |
| `FRONTEND_ORIGIN` | Allowed frontend domain | CORS security |
| `GOOGLE_CLIENT_ID` | OAuth client ID | ✅ Can be public but keep safe |

---

## Troubleshooting

### API Calls Failing (CORS Error)
**Problem:** Frontend can't connect to backend
**Solution:**
1. Check `FRONTEND_ORIGIN` in backend matches your Netlify URL exactly
2. Update `app.js` CORS configuration
3. Restart backend

### Environment Variables Not Loading
**Solution:**
- Netlify: Go to Site Settings → Build & Deploy → Environment
- Railway: Check Variables in project settings
- Verify variable names match exactly

### Build Fails
**Check:**
- All dependencies installed: `npm install`
- No TypeScript errors: `npm run build`
- All imports are correct

### 502 Bad Gateway
**Means:** Frontend deployed, backend not responding
**Solution:**
1. Check backend is running
2. Verify backend URL in frontend env vars
3. Check backend logs for errors

---

## Custom Domain (Optional)

### On Netlify
1. Go to Site Settings → Domain Management
2. Click "Add Custom Domain"
3. Follow DNS setup instructions

### Backend Custom Domain
1. Update CORS to include custom domain
2. Update frontend env vars to use custom domain
3. Set DNS records at your domain provider

---

## Security Checklist

- [ ] Never commit `.env` files (already in `.gitignore`)
- [ ] Set strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`
- [ ] Enable HTTPS (automatic on Netlify/Railway/Heroku)
- [ ] Restrict CORS origins to only your domains
- [ ] Rotate secrets regularly
- [ ] Monitor logs for suspicious activity
- [ ] Keep dependencies updated: `npm audit`

---

## Next Steps

1. Deploy backend first
2. Get backend URL
3. Update frontend env variables
4. Deploy frontend
5. Test all features
6. Set up custom domain (optional)
7. Monitor in production

Need help? Check logs on hosting platform dashboards!
