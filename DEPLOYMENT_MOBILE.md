# Deploying White Circle Mobile App

Since this is an **Expo** app, deployment is handled via **EAS (Expo Application Services)**.

## Prerequisites
1.  **Expo Account**: Sign up at [expo.dev](https://expo.dev).
2.  **EAS CLI**: Install globally:
    ```bash
    npm install -g eas-cli
    ```
3.  **Login**:
    ```bash
    eas login
    ```

## Option 1: Build for Android (APK/AAB)
To generate an installation file for Android phones:

1.  **Configure Build**:
    ```bash
    eas build:configure
    ```
    - Select `Android`.
    - It will create an `eas.json` file.

2.  **Run Build**:
    ```bash
    npx eas-cli build -p android --profile preview
    ```
    - This will upload your code to Expo and build it in the cloud.
    - **Wait**: It takes ~15-20 minutes.
    - **Result**: You will get a **Direct Download Link** for the `.apk` file.
    - **Action**: Download this file to your phone and install it (Side-loading). **No Play Store needed.**

3.  **Install**:
    - Download the APK on your phone and install it.

## Option 2: Build for iOS (IPA)
*Note: You need an Apple Developer Account ($99/year) for this.*

1.  **Run Build**:
    ```bash
    eas build -p ios --profile preview
    ```
2.  **Follow Prompts**: You will need to log in with your Apple ID to generate certificates.

## Option 3: Publish Updates (Over-the-Air)
If you just changed some JavaScript/Styling (no new native packages), you can update the app instantly without re-downloading!

```bash
npx expo export
eas update --branch production --message "Fixed bug"
```
Keep in mind, this only works if users already have the app installed.

## ⚠️ Important: Production Mode
Right now, the app is in **Demo Mode**.
Before building for the App Store/Play Store:
1.  Open `components/AuthContext.tsx`.
2.  Replace the `AsyncStorage` logic with real `Firebase Auth`.
3.  Ensure `USE_MOCK` is off in your config.
