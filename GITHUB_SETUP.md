# GitHub Setup Guide

## Step 1: Create a New GitHub Repository

1. Go to [GitHub](https://github.com) and log in
2. Click the **+** icon in the top-right corner
3. Select **"New repository"**
4. Fill in:
   - Repository name: `member-reports` (or your preferred name)
   - Description: `Member reports portal with admin dashboard`
   - Set to **Public** or **Private** (your choice)
   - **DO NOT** initialize with README, .gitignore, or license
5. Click **"Create repository"**

## Step 2: Initialize Git and Push

Open a terminal/command prompt in the project directory:

```bash
cd "C:\Users\HP USER\Desktop\Code\reports"

# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Member reports portal with Firebase Firestore"

# Add your GitHub repository (replace YOUR_USERNAME and REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push to main branch
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Vercel

1. Go to [Vercel](https://vercel.com)
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository
4. Add Environment Variables:
   - `FIREBASE_SERVICE_ACCOUNT_KEY` - Paste your Firebase service account JSON as a single line
   - (Optional) `ADMIN_PASSWORD` - Set custom admin password
5. Click **"Deploy"**

## Firebase Service Account Setup

If you haven't set up Firebase:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Firestore Database**
4. Go to **Project Settings** → **Service Accounts**
5. Click **"Generate new private key"** and download the JSON
6. For Vercel: Paste the JSON content as `FIREBASE_SERVICE_ACCOUNT_KEY` environment variable
7. For local dev: Place the JSON file in `/Code/` directory (same level as reports folder)

## Notes

- The service account file is in `.gitignore` and won't be pushed to GitHub
- Never commit service account keys to public repositories
- The project uses Firebase Firestore for data persistence
