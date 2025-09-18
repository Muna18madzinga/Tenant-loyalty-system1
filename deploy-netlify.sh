#!/bin/bash

# Netlify Deployment Script for Stamp Loyalty System
# This script builds and deploys the frontend to Netlify

echo "🚀 Starting Netlify deployment for Stamp..."

# Change to frontend directory
cd frontend

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create production environment file if it doesn't exist
if [ ! -f .env.production ]; then
    echo "⚙️ Creating production environment file..."
    cp .env.example .env.production
fi

# Build the project for production
echo "🔨 Building project for production..."
npm run build:netlify

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ Build completed successfully!"
    echo "📁 Build output is in: frontend/dist/"
    echo ""
    echo "🌐 Ready for Netlify deployment!"
    echo ""
    echo "Next steps:"
    echo "1. Go to https://app.netlify.com"
    echo "2. Drag and drop the 'frontend/dist' folder"
    echo "3. Or connect your Git repository for auto-deploy"
    echo ""
    echo "📋 Environment variables to set in Netlify:"
    echo "- VITE_API_URL=https://your-backend-api.herokuapp.com/api/v1"
    echo "- VITE_FIREBASE_API_KEY=AIzaSyAB_6jYvT-A35lpkMW04x-7LUSxc2gU-Q8"
    echo "- VITE_FIREBASE_AUTH_DOMAIN=stamp-bb18e.firebaseapp.com"
    echo "- VITE_FIREBASE_PROJECT_ID=stamp-bb18e"
    echo "- VITE_FIREBASE_STORAGE_BUCKET=stamp-bb18e.firebasestorage.app"
    echo "- VITE_FIREBASE_MESSAGING_SENDER_ID=743798305511"
    echo "- VITE_FIREBASE_APP_ID=1:743798305511:web:48044809014bd1909f2842"
    echo "- VITE_FIREBASE_MEASUREMENT_ID=G-PR62B0LFTG"
else
    echo "❌ Build failed!"
    echo "Please check the errors above and fix them before deploying."
    exit 1
fi