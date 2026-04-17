# RXScan App Setup & Deployment Guide

## Table of Contents
1. [Backend Deployment (Railway)](#1-backend-deployment-railway)
2. [Local Setup (App)](#2-local-setup-app)
3. [Android Production Build (EAS)](#3-android-production-build-eas)

---

## 1. Backend Deployment (Railway)

This app uses a simple Node.js backend to handle complex operations (like the Gemini AI calls) securely, keeping API keys off the user's phone. We will host this securely and for free (or very cheap) using **Railway.app**.

### Step A: Prepare your Railway Account
1. Go to [Railway.app](https://railway.app/) and create a free account using GitHub.
2. Click **"New Project"**.
3. Select **"Deploy from GitHub repo"** (you will need to push the `server` folder of this codebase to a GitHub repository first).

### Step B: Configure the Environment Variables
Your AI features won't work without telling the server what your Gemini API key is.
1. In your new Railway project dashboard, click on your backend service.
2. Go to the **"Variables"** tab.
3. Add the following variable:
   - **Variable Name:** `GEMINI_API_KEY`
   - **Value:** *(Paste your real Google Gemini API Key here)*
4. Railway will automatically rebuild and deploy your server. 
### In case you want to use gemini Ai for analysis
### Or Else Install Tesseract into railway. - Mandatory

### Right now the backend runs from railway from my 30days free tier account 



### Step C: Get your Live URL
Once Railway finishes deploying (look for the green success checkmark):
1. Go to the **"Settings"** tab of your Railway service.
2. Look for the **"Public Networking"** section and click "Generate Domain" if one isn't there.
3. **Copy this URL** (It will look something like `rxscan-backend-production.up.railway.app`).

---

## 2. Local Setup (App)

Now that your backend is alive on the internet, you need to connect your mobile app to it.

### Step A: Connect to Backend
1. Open the `mobile/src/services/api.ts` file in your code editor.
2. Find the constant named `API_URL`.
3. Change it from `http://localhost:3000` to your new Railway URL you copied earlier.
   - Example: `const API_URL = "https://rxscan-backend-production.up.railway.app";`

### Step B: Install Dependencies
1. Open a terminal and navigate strictly into the `mobile` folder.
   ```bash
   cd mobile
   ```
2. Run the NPM install command to grab all the code packages:
   ```bash
   npm install
   ```

---

## 3. Android Production Build (EAS)

This app uses a specialized Native Android feature called **Notifee Full-Screen Intents**. It allows the app to aggressively wake up a locked Android phone to alert the user it is time to take their medicine. 

Because we use custom Android lock-screen permissions, **this app cannot be run in Expo Go**. You must build a real Android APK (development build) or AAB (production build) to test and publish it. We do this using Expo Application Services (EAS).

### Step A: Setup EAS
1. Create a free account at [Expo.dev](https://expo.dev/).
2. In your terminal (inside the `mobile` folder), run:
   ```bash
   npm install -g eas-cli
   eas login
   ```
   *Log in with your Expo credentials.*

### Step B: Generate the Production File for Google Play
When you are completely ready to put the app on the Google Play Store, you need an `.aab` (Android App Bundle) file.

1. Ensure your `app.json` has your final package name. It currently has: `"package": "com.rxscanner"`.
2. Run this command to tell Expo's cloud servers to compile your app:
   ```bash
   eas build -p android --profile production
   ```
3. The terminal will ask you if you want to generate a new Android keystore. Press **Yes (Y)**. *Expo will safely save this key for you on their servers.*
4. Grab a coffee! The build takes about 5 to 10 minutes.
5. Once finished, Expo will give you a link to download the `.aab` file.
6. **Upload this `.aab` file directly to the Google Play Console** to publish your app to the world!
