# Firebase Setup Instructions

## Option 1: Using Environment Variable (Recommended for Vercel)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project or create a new one
3. Go to **Project Settings** > **Service Accounts**
4. Click **Generate new private key**
5. Download the JSON file
6. Open the JSON file and copy its contents
7. Paste it as a single-line string in your environment variable:

```env
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"...","private_key_id":"...","private_key":"...","client_email":"...","client_id":"...","auth_uri":"...","token_uri":"...","auth_provider_x509_cert_url":"...","client_x509_cert_url":"..."}'
```

**Note:** Replace actual newlines with `\n` when pasting as an environment variable.

## Option 2: Using Service Account File (Local Development)

Place your service account JSON file in the project root directory:

```
/home/cdjohnel/reports/test-project-ae7c5-firebase-adminsdk-fbsvc-b8e0f4641f.json
```

Or update the path in `lib/firebase.ts` to match your file location.

## Firestore Security Rules

Add these rules to your Firestore database:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // For development - allow all access
    // TODO: Restrict for production
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

## Create Firestore Database

If you haven't created a Firestore database:

1. Go to **Build** > **Firestore Database** in Firebase Console
2. Click **Create database**
3. Choose **Start in test mode** (or add the rules above)
4. Select a location (choose one closest to your users)
