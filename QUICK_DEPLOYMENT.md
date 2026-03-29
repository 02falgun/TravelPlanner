# 🚀 Quick Start: Deploy to Netlify + Backend

## The Simplest Path (30 minutes)

### Prerequisites
- GitHub account with this repo (or push it there)
- Railway account (free tier available)
- Netlify account (free tier available)

---

## 1️⃣ Deploy Backend (10 min)

### Go to Railway.app
```
1. Sign up at https://railway.app
2. New Project → Deploy from GitHub
3. Select your travel_companion repo
4. It auto-detects the backend
```

### Add these Environment Variables in Railway:
```
MONGODB_URI=mongodb+srv://kavtech2025_db_user:gO2hRH0VPZkLUxmh@kavtech-1.ur2hnsg.mongodb.net/?appName=KavTech-1
DB_PASSWORD=gO2hRH0VPZkLUxmh
BACKEND_PORT=8000
FRONTEND_ORIGIN=https://YOUR_NETLIFY_DOMAIN.netlify.app
JWT_ACCESS_SECRET=make-this-a-long-random-string-at-least-32-chars
JWT_REFRESH_SECRET=make-this-another-long-random-string
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d
```

### Wait for Deploy ✅
- Check Railway dashboard for your backend URL
- Example: `https://travel-api-random.up.railway.app`
- **Copy this URL** - you'll need it

---

## 2️⃣ Update Frontend Config (5 min)

### Edit `netlify.toml`
Replace `YOUR_BACKEND_URL` with your Railway URL:
```toml
[context.production]
  environment = { REACT_APP_API_URL = "https://travel-api-random.up.railway.app/api/" }
```

### Edit `.env.production`
```env
REACT_APP_API_URL=https://travel-api-random.up.railway.app/api/
REACT_APP_GOOGLE_MAPS_API_KEY=YOUR_PRODUCTION_KEY
REACT_APP_SOCKET_URL=https://travel-api-random.up.railway.app
```

### Edit `backend/src/app.js` - Find the CORS section and update:
```javascript
const allowedOrigins = [
  'https://YOUR_NETLIFY_DOMAIN.netlify.app'
];
```

### Commit & Push to GitHub
```bash
git add .
git commit -m "Configure production deployment"
git push origin main
```

---

## 3️⃣ Deploy Frontend (10 min)

### Go to Netlify.com
```
1. Sign up/login at https://netlify.com
2. "Add new site" → "Import an existing project"
3. Select GitHub
4. Choose your travel_companion repo
5. Build command: npm run build
6. Publish directory: build
7. Click Deploy
```

### Wait for Deploy ✅
- Netlify URL shown: `https://your-domain.netlify.app`
- Click the link to verify it works

### Go Back and Add Variables to Netlify
```
1. Site Settings → Build & Deploy → Environment
2. Add production variables:
   REACT_APP_API_URL=https://your-railway-url/api/
   REACT_APP_GOOGLE_MAPS_API_KEY=YOUR_KEY
   REACT_APP_SOCKET_URL=https://your-railway-url
3. Trigger a new deployment
```

---

## 4️⃣ Test Everything

### Open your Netlify URL in browser
```
✅ Homepage loads
✅ Can search destinations  
✅ Can view trips
✅ Can create a trip
✅ Open DevTools (F12) - Network tab
   Should see API calls to your Railway backend
```

### If API calls fail:
Check in this order:
1. Railway backend is running (check Railway dashboard)
2. Environment variable `REACT_APP_API_URL` is correct
3. CORS is allowing your Netlify domain

---

## 5️⃣ Optional: Add Custom Domain

### Buy domain at GoDaddy, Namecheap, etc.

### Add to Netlify
```
1. Site Settings → Domain Management
2. "Add custom domain"
3. Follow the DNS setup instructions
4. Usually takes 5-30 minutes to activate
```

---

## 🎯 Done! Your App is Live

### Your Frontend
`https://your-domain.netlify.app`

### Your Backend API
`https://your-railway-url/api/`

### What's Deployed
- ✅ Frontend (React) - Netlify
- ✅ Backend (Node.js) - Railway  
- ✅ Database - MongoDB Atlas
- ✅ SSL/HTTPS - Automatic

---

## 📊 Monitor Your App

### Netlify
- Site Settings → Logs
- View build history and runtime errors

### Railway
- Deployments tab
- Check logs if backend acts weird

### MongoDB Atlas
- Cluster → Monitoring
- Check database performance

---

## 🔒 Security Notes

1. **Never commit `.env` files** (they're in `.gitignore`)
2. **Use strong JWT secrets** (not simple strings)
3. **Don't share your MongoDB URI** publicly
4. Both platforms provide HTTPS automatically
5. Keep dependencies updated: `npm audit fix`

---

## 🆘 Common Issues

| Problem | Solution |
|---------|----------|
| API returns 401 | Check JWT secret and token |
| CORS error in console | Update `FRONTEND_ORIGIN` in Railway and redeploy |
| Build fails on Netlify | Run `npm run build` locally to find error |
| Backend not responding (502) | Check Railway service is running |
| Destination data not showing | Verify MongoDB connection with: `curl https://YOUR_BACKEND_URL/api/destinations/` |

---

## 📚 Full Docs

- `DEPLOYMENT_GUIDE.md` - Complete step-by-step guide
- `PRODUCTION_CHECKLIST.md` - Pre-deploy checklist
- `QUICK_START.md` - Local development guide

---

## Next Steps

1. ✅ Have you deployed the backend? (5-10 min)
2. ✅ Updated frontend config? (5 min)
3. ✅ Deployed frontend? (5-10 min)
4. ✅ Everything working? Test it!
5. ✅ Add custom domain? (Optional, 30 min)

**Total time: ~30-45 minutes to go live!** 🚀
