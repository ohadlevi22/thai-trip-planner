# 🚀 Deployment Guide

This guide will help you deploy your Thai Trip Planner to production using Vercel (recommended) or other platforms.

## 📋 Pre-Deployment Checklist

- [ ] All environment variables are in `.env.local`
- [ ] Firebase project is configured
- [ ] Anthropic API key is obtained
- [ ] Git repository is initialized
- [ ] Sensitive files are in `.gitignore`

## 🌐 Option 1: Deploy to Vercel (Recommended)

Vercel offers the easiest deployment with automatic HTTPS, global CDN, and serverless functions.

### Step 1: Push to GitHub

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Thai Trip Planner with AI assistant"

# Create GitHub repo and push
# Go to github.com and create a new repository
git remote add origin https://github.com/YOUR_USERNAME/thai-trip-planner.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy with Vercel

#### Option A: Via Vercel Dashboard (Easiest)

1. Go to [vercel.com](https://vercel.com)
2. Sign up/login with GitHub
3. Click "New Project"
4. Import your `thai-trip-planner` repository
5. Configure environment variables:
   - Click "Environment Variables"
   - Add all variables from `.env.local`:
     ```
     REACT_APP_FIREBASE_API_KEY
     REACT_APP_FIREBASE_AUTH_DOMAIN
     REACT_APP_FIREBASE_PROJECT_ID
     REACT_APP_FIREBASE_STORAGE_BUCKET
     REACT_APP_FIREBASE_MESSAGING_SENDER_ID
     REACT_APP_FIREBASE_APP_ID
     REACT_APP_ANTHROPIC_API_KEY
     ```
6. Click "Deploy"
7. Your app will be live at `https://your-app.vercel.app`

#### Option B: Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? Select your account
# - Link to existing project? No
# - What's your project's name? thai-trip-planner
# - In which directory is your code? ./
# - Override settings? No

# Add environment variables
vercel env add REACT_APP_FIREBASE_API_KEY
vercel env add REACT_APP_FIREBASE_AUTH_DOMAIN
# ... add all other env variables

# Deploy to production
vercel --prod
```

### Step 3: Configure Custom Domain (Optional)

1. In Vercel Dashboard → Settings → Domains
2. Add your domain (e.g., `thaitripplanner.com`)
3. Follow DNS configuration instructions
4. SSL certificate is automatic

## 🔷 Option 2: Deploy to Netlify

### Step 1: Build Configuration

Create `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "build"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Step 2: Deploy

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build the app
npm run build

# Deploy
netlify deploy

# Deploy to production
netlify deploy --prod
```

### Step 3: Add Environment Variables

1. Go to Netlify Dashboard
2. Site Settings → Environment Variables
3. Add all variables from `.env.local`

## 🐳 Option 3: Deploy with Docker

Create `Dockerfile`:
```dockerfile
# Build stage
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Create `nginx.conf`:
```nginx
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    location /api {
        proxy_pass http://localhost:3001;
    }
}
```

Build and run:
```bash
docker build -t thai-trip-planner .
docker run -p 80:80 --env-file .env.local thai-trip-planner
```

## 🔥 Firebase Hosting (Alternative)

Since you're already using Firebase:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize
firebase init hosting

# Select:
# - Use existing project
# - Public directory: build
# - Single-page app: Yes
# - GitHub Actions: No

# Build and deploy
npm run build
firebase deploy
```

## 🔐 Security Considerations

### Environment Variables
- ✅ Never commit `.env.local` to git
- ✅ Use different API keys for production
- ✅ Rotate keys regularly
- ✅ Set up CORS properly

### Firebase Rules
Update Firestore rules for production:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /trips/{tripId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

### API Rate Limiting
Consider implementing rate limiting for the Anthropic API:
```javascript
// In api/index.js
const rateLimit = new Map();

function checkRateLimit(ip) {
  const limit = 100; // requests per hour
  const current = rateLimit.get(ip) || 0;
  if (current > limit) return false;
  rateLimit.set(ip, current + 1);
  return true;
}
```

## 🎯 Post-Deployment

### Monitor Your App
1. **Vercel Analytics**: Built-in analytics dashboard
2. **Firebase Console**: Monitor Firestore usage
3. **Anthropic Console**: Track API usage

### Set Up Alerts
- Firebase budget alerts
- Anthropic API usage alerts
- Vercel function execution alerts

### Performance Optimization
```bash
# Analyze bundle size
npm run build
npm run analyze

# Optimize images
npm install --save-dev imagemin-cli
npx imagemin public/images/* --out-dir=public/images
```

## 🚨 Troubleshooting

### Common Issues

**Environment variables not working:**
- Ensure all start with `REACT_APP_`
- Restart build after adding variables
- Check Vercel/Netlify dashboard for typos

**API calls failing in production:**
- Check CORS settings
- Verify API endpoint URLs
- Check browser console for errors

**Firebase connection issues:**
- Verify Firebase project settings
- Check authentication rules
- Ensure domains are whitelisted

**Build failures:**
```bash
# Clear cache and rebuild
rm -rf node_modules package-lock.json
npm install
npm run build
```

## 📊 Monitoring Checklist

After deployment, monitor:
- [ ] Page load times
- [ ] API response times
- [ ] Error rates
- [ ] User engagement
- [ ] Firebase usage
- [ ] Anthropic API usage

## 🎉 Success!

Your Thai Trip Planner is now live! Share your deployment URL and start planning amazing trips to Thailand.

**Deployment URLs:**
- Production: `https://your-app.vercel.app`
- Preview: `https://your-app-git-branch.vercel.app`

**Next Steps:**
1. Share with friends for feedback
2. Monitor usage and costs
3. Iterate based on user feedback
4. Add more features!

---

Need help? Open an issue on GitHub or check the main README for more information.