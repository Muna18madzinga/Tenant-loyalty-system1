# Netlify Deployment Guide for Stamp

## Quick Deploy to Netlify

### Option 1: One-Click Deploy
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/yourusername/stamp-loyalty-system)

### Option 2: Manual Deploy

1. **Prepare the Build**
   ```bash
   cd frontend
   npm install
   npm run build
   ```

2. **Deploy to Netlify**
   - Drag and drop the `frontend/dist` folder to Netlify
   - Or connect your Git repository for automatic deployments

### Option 3: Netlify CLI Deploy

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login and Deploy**
   ```bash
   cd frontend
   npx netlify login
   npx netlify deploy --prod --dir=dist
   ```

## Configuration

### Environment Variables
Set these in Netlify dashboard under Site Settings > Environment Variables:

**Required:**
- `VITE_API_URL` - Your backend API URL
- `VITE_APP_NAME` - Stamp

**Firebase (if using):**
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`

**Payment Processing:**
- `VITE_STRIPE_PUBLISHABLE_KEY`
- `VITE_PAYMENT_PROCESSOR`

### Build Settings
- **Build Command:** `npm run build`
- **Publish Directory:** `dist`
- **Base Directory:** `frontend`

### Features Included
- ✅ Modern Visa billing with MasterCard network processing
- ✅ Fully functional authentication system
- ✅ Interactive dashboard components
- ✅ Payment processing simulation
- ✅ State management with Zustand
- ✅ Responsive design with Tailwind CSS

### Post-Deployment
1. Update `VITE_API_URL` to point to your deployed backend
2. Configure custom domain if needed
3. Set up form handling for contact forms
4. Enable Netlify Functions if needed for serverless backend

### Troubleshooting
- If routes don't work, ensure `_redirects` file is in place
- Check environment variables are set correctly
- Verify build command produces `dist` folder
- Check browser console for API endpoint errors