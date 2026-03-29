# Production Deployment Checklist

## Pre-Deployment

### Frontend Preparation
- [ ] Run `npm run build` and verify no errors
- [ ] Test build locally: `npm install -g serve && serve -s build`
- [ ] All environment variables set in `.env.production`
- [ ] API endpoints point to production backend
- [ ] Remove console.logs from production code (optional)

### Backend Preparation  
- [ ] Create `backend/package.json` ✅ Done
- [ ] Set strong JWT secrets in `.env.production`
- [ ] Update `FRONTEND_ORIGIN` in backend `.env.production`
- [ ] Test backend locally: `npm run start:backend`
- [ ] Verify MongoDB connection is working
- [ ] All dependencies installed in backend

---

## Deployment Order

### Step 1: Deploy Backend First

#### Option A: Railway (Recommended)
```bash
# 1. Go to railway.app and create account
# 2. Connect GitHub & select this repository
# 3. Add environment variables from backend/.env.production
# 4. Copy the backend URL (e.g., https://travel-api.up.railway.app)
```

#### Option B: Heroku
```bash
# 1. Install Heroku CLI
# 2. heroku login
# 3. heroku create your-travel-backend
# 4. heroku config:set -a your-travel-backend < backend/.env.production
# 5. git push heroku main
# 6. Copy the backend URL from heroku dashboard
```

#### Option C: Render
```bash
# 1. Go to render.com and create account
# 2. Create new Web Service
# 3. Connect GitHub repository
# 4. Set environment variables in dashboard
# 5. Deploy and copy the URL
```

### Step 2: Update Frontend with Backend URL

```bash
# Get your backend URL from hosting dashboard
# Update these files:
```

**Update `netlify.toml`:**
```toml
[context.production]
  environment = { REACT_APP_API_URL = "https://YOUR_BACKEND_URL/api/" }
```

**Update `.env.production`:**
```env
REACT_APP_API_URL=https://YOUR_BACKEND_URL/api/
```

**Update `backend/src/app.js` CORS:**
```javascript
const allowedOrigins = [
  'https://your-netlify-domain.netlify.app',
  'https://yourdomain.com'
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
```

### Step 3: Deploy Frontend to Netlify

#### Option A: Via Dashboard
```
1. Go to netlify.com
2. Click "Add new site" → "Import existing project"
3. Select your GitHub repository
4. Build command: npm run build
5. Publish directory: build
6. Add environment variables:
   - REACT_APP_API_URL=https://YOUR_BACKEND_URL/api/
   - REACT_APP_GOOGLE_MAPS_API_KEY=YOUR_KEY
   - REACT_APP_SOCKET_URL=https://YOUR_BACKEND_URL
7. Deploy!
```

#### Option B: Via CLI
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=build
```

---

## Verification

### Test Backend
```bash
# From terminal or browser
curl https://YOUR_BACKEND_URL/api/destinations/

# Should return: [{"id":"...", "name":"...", ...}, ...]
```

### Test Frontend
```
1. Open https://your-netlify-domain.netlify.app
2. Browse destinations - should show data from backend
3. Try to create a trip
4. Open DevTools (F12) → Network tab
5. Should see successful requests to backend API
```

### Test Key Features
- [ ] Homepage loads
- [ ] Can search destinations
- [ ] Can view trip list
- [ ] Can create a new trip
- [ ] Can add activities to itinerary
- [ ] Can join/leave trips
- [ ] Map displays correctly

---

## After Deployment

### Setup Custom Domain (Optional)
```
Netlify: Site Settings → Domain Management → Add custom domain
DNS: Point your domain to Netlify nameservers
Backend: Update CORS to include custom domain
```

### Monitor in Production
```
Netlify: Analytics & Functions → Logs
Railway/Heroku/Render: Check service logs
```

### Backup Strategy
```
MongoDB: Already on Atlas (managed)
Code: Committed to GitHub
```

---

## Troubleshooting

### 406 Not Acceptable / API call fails
```
Check: REACT_APP_API_URL matches backend URL exactly
Fix: Update netlify.toml and .env.production
```

### CORS Error in Browser Console
```
Check: backend/.env.production FRONTEND_ORIGIN/CORS
Fix: Add exact Netlify domain to allowed origins
Re-deploy backend
```

### Build fails on Netlify
```
Check: npm run build works locally
Fix: 
1. npm install
2. Check for TypeScript errors
3. Missing environment variables
```

### Backend not responding (502 error)
```
Check: Backend is running on hosting platform
Fix:
1. Check backend logs
2. Verify MongoDB connection
3. Check environment variables
```

### Intermittent API failures
```
Check: Rate limiting settings
Fix: Adjust express-rate-limit in backend/src/app.js
```

---

## Important Security Notes

1. **Never commit .env files** (already in .gitignore)
2. **Use strong JWT secrets** - minimum 32 random characters
3. **Enable HTTPS** - automatic on all platforms
4. **Restrict CORS** - only allow your domains
5. **Rotate secrets** - periodically change JWT secrets
6. **Monitor logs** - watch for suspicious activity
7. **Keep dependencies updated** - run `npm audit`

---

## Rollback Procedure

If something goes wrong:

```bash
# Frontend: Netlify automatically keeps previous deploys
# Go to Deploys → Click previous version → Publish

# Backend:
# Railway: Click previous deployment to rollback
# Heroku: heroku releases:rollback
# Render: Select previous deploy version
```

---

## Performance Tips

1. **Frontend**: Netlify has built-in CDN, auto-optimizes
2. **Backend**: 
   - Add database indexing
   - Implement caching headers
   - Use Connection pooling
3. **API**: Implement pagination for lists
4. **Images**: Optimize before upload

---

## Next: Add Your Custom Domain

1. Register domain at Route53, Namecheap, GoDaddy, etc.
2. Update nameservers to Netlify
3. Update backend CORS to accept custom domain
4. Update links in frontend
5. Verify SSL certificate (auto-generated)

---

## Getting Help

- Netlify Docs: https://docs.netlify.com
- Railway Docs: https://railway.app/docs
- Heroku Docs: https://devcenter.heroku.com
- MongoDB Atlas: https://www.mongodb.com/docs/atlas/

Good luck! 🚀
