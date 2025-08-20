# Firebase Setup Instructions

This guide will help you set up Firebase for the Thai Trip Planner app to enable real-time collaboration, sharing, and cloud storage.

## Prerequisites

- A Google account
- Node.js and npm installed
- The Thai Trip Planner app downloaded locally

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter a project name (e.g., "thai-trip-planner")
4. Choose whether to enable Google Analytics (optional)
5. Click "Create project"

## Step 2: Set up Firebase Authentication

1. In your Firebase project console, click on "Authentication" in the left sidebar
2. Click on the "Sign-in method" tab
3. Enable "Anonymous" sign-in:
   - Click on "Anonymous"
   - Toggle the "Enable" switch
   - Click "Save"

## Step 3: Set up Cloud Firestore

1. In your Firebase project console, click on "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in test mode" for now (we'll secure it later)
4. Select your preferred location (choose closest to your users)
5. Click "Done"

## Step 4: Get your Firebase Configuration

1. In your Firebase project console, click on the gear icon (⚙️) next to "Project Overview"
2. Select "Project settings"
3. Scroll down to the "Your apps" section
4. Click on the web icon (`</>`) to add a web app
5. Enter an app nickname (e.g., "Thai Trip Planner Web")
6. Don't check "Set up Firebase Hosting" for now
7. Click "Register app"
8. Copy the configuration object that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

## Step 5: Configure Environment Variables

1. In your project root directory, create a file named `.env.local`
2. Add your Firebase configuration:

```env
REACT_APP_FIREBASE_API_KEY=your-api-key-here
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

3. Replace the placeholder values with your actual Firebase configuration values

## Step 6: Set up Firestore Security Rules (Optional but Recommended)

For better security, update your Firestore rules:

1. Go to Firestore Database in your Firebase console
2. Click on the "Rules" tab
3. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write access to trips collection
    match /trips/{tripId} {
      allow read, write: if true; // For simplicity - you can add auth checks later
    }
  }
}
```

4. Click "Publish"

## Step 7: Test Your Setup

1. Start your development server:
   ```bash
   npm start
   ```

2. Open your app in the browser
3. Create a new trip and add some destinations
4. Click the "Share Trip" button
5. You should see sharing options and be able to copy shareable links
6. Test the sharing by opening the link in an incognito window

## Features Now Available

✅ **Anonymous Authentication**: Users can share trips without creating accounts
✅ **Real-time Sync**: Changes sync automatically across devices
✅ **Shareable URLs**: Generate links for view-only or collaborative editing
✅ **Offline Support**: App works offline with localStorage backup
✅ **Trip Cloning**: Viewers can create their own editable copies
✅ **Live Collaboration**: Multiple users can edit the same trip simultaneously

## Troubleshooting

### "Failed to connect to Firebase" Error
- Check that your `.env.local` file exists and contains the correct values
- Ensure all environment variables start with `REACT_APP_`
- Restart your development server after creating `.env.local`

### "Permission denied" Error
- Check your Firestore security rules
- Ensure Anonymous authentication is enabled
- Try using test mode rules temporarily

### Sharing Links Don't Work
- Check that your Firebase configuration is correct
- Ensure Firestore database is created and accessible
- Check browser console for any JavaScript errors

### Real-time Updates Not Working
- Verify that the Firestore database is properly set up
- Check that both devices/tabs are online
- Look for any console errors related to Firestore listeners

## Security Considerations for Production

When deploying to production, consider implementing:

1. **User Authentication**: Replace anonymous auth with Google/email sign-in
2. **Access Control**: Add user-based permissions to Firestore rules
3. **Rate Limiting**: Implement rate limiting for API calls
4. **Data Validation**: Add server-side validation for trip data
5. **Backup Strategy**: Set up automatic backups for your Firestore data

## Need Help?

If you encounter any issues:
1. Check the browser console for error messages
2. Verify your Firebase project settings
3. Ensure all dependencies are installed (`npm install`)
4. Try clearing browser cache and localStorage

For more advanced Firebase features, check out the [Firebase Documentation](https://firebase.google.com/docs).