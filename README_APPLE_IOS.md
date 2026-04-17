# RXScan iOS Deployment Guide

If you wish to deploy **RXScan** to the Apple App Store in the future, please read this guide carefully. 

Apple has extremely strict, fundamentally different rules than Android regarding how an app can wake up a phone when the screen is locked. 

## ⚠️ Important iOS Constraint: Aggressive Alarms ⚠️

In our Android version, we use `@notifee/react-native` combined with Android-specific `AndroidManifest` permissions (`USE_FULL_SCREEN_INTENT`) to force a full-screen React component (`AlarmScreen.tsx`) to pop up over the user's lock screen. 

**Apple iOS does not allow this behavior for third-party apps.** You cannot force an app to the foreground and open a custom UI when the iPhone is locked. Period. The only app that can do this on an iPhone is Apple's own built-in Clock application.

### What You Must Do For iOS

To release this app on iOS, you must gracefully downgrade the alarm system back to a standard push notification.

1. **Remove Android Imports:**
   If you try to build iOS with the Android Intent code, the app will crash or Apple will reject it. You will need to wrap the `if (Platform.OS === 'android')` around the Notifee intent generation logic inside `src/utils/nativeAlarm.ts` and `App.tsx`.
2. **Standard Push Notifications:**
   For iOS, you must use standard `expo-notifications` with the `interruptionLevel: 'critical'` flag (which requires a special entitlement request from Apple, see below) or simply let it arrive as a loud push notification that the user must manually tap to open the app.
3. **Handle Notification Taps:**
   When the user taps the iOS drop-down notification banner, *then* you can programmatically navigate them to the `AlarmScreen.tsx` to mark the pill as taken.

---

## Releasing on the Apple App Store

Once your code is iOS compliant, here is the process to publish:

### 1. Developer Account & Costs
- You must enroll in the **Apple Developer Program**.
- **Cost:** $99 USD per year (recurring automatically).
- **Requirements:** An Apple ID, and identity verification (often requiring a D-U-N-S number if you are registering as a company rather than an individual).

### 2. Critical Alerts Entitlement
Because this is a medical reminder app, you want the alarm to bypass the iOS physical "Mute Switch" and "Do Not Disturb" focus modes. 
- You must explicitly apply for the **Critical Alerts Entitlement** through your Apple Developer portal online. You will have to write an essay to Apple explaining why your app's notifications are a literal matter of life or death/medical necessity. They often reject standard utility apps, but pill reminders usually get approved.

### 3. Building for iOS
Because you are using React Native / Expo, you do not need to own a physical Mac computer to build the app! Expo will rent a Mac in the cloud for you.

1. Ensure your `app.json` has an iOS bundle identifier:
   ```json
   "ios": {
     "bundleIdentifier": "com.rxscanner.app"
   }
   ```
2. Run the EAS build command for iOS:
   ```bash
   eas build -p ios --profile production
   ```
3. EAS will ask you to log into your paid Apple Developer account in the terminal. It will automatically generate all the required certificates and provisioning profiles for you.
4. When the build finishes, it will generate an `.ipa` file.
5. You can use the EAS CLI to automatically submit this file straight to Apple App Store Connect:
   ```bash
   eas submit -p ios
   ```

### 4. App Store Review
Once submitted to App Store Connect, you must fill out your screenshots, privacy policy link, and app description. You will then click **Submit for Review**. An actual human being at Apple will download and test your app. This process takes anywhere from 24 to 72 hours. If they find bugs or rule violations, they will reject it and tell you why.
