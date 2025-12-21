# WasteWise: Smart Wastage Bin System

This is a Next.js application for "WasteWise", a smart waste management system built with Firebase.

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

You can start editing the page by modifying `src/app/page.tsx`. The page auto-updates as you edit the file.

### Prerequisites

- Node.js (v18 or later)
- npm or yarn
- A Firebase project

### Firebase Setup

1.  Create a Firebase project at [https://console.firebase.google.com/](https://console.firebase.google.com/).
2.  Enable the following Firebase services:
    -   **Authentication**: Enable the "Email/Password" sign-in method.
    -   **Firestore Database**: Create a new database.
3.  Go to your project settings and find your Firebase configuration object.
4.  Create a `.env.local` file in the root of the project by copying `.env.local.example`.
5.  Fill in the `.env.local` file with your Firebase project credentials.

### Google Maps API Setup

1.  In the Google Cloud Console, enable the **Maps JavaScript API**.
2.  Create an API key.
3.  Add the API key to your `.env.local` file as `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.

### Firestore Security Rules

The project includes a `firestore.rules` file with basic security rules. You should deploy these rules to your Firestore database using the Firebase CLI:

```bash
firebase deploy --only firestore:rules
```

## Deployment

This project is configured for [Firebase App Hosting](https://firebase.google.com/docs/app-hosting).

To deploy your application:

1.  Install the Firebase CLI: `npm install -g firebase-tools`
2.  Login to Firebase: `firebase login`
3.  Initialize Firebase in your project directory: `firebase init` (select App Hosting and your project)
4.  Deploy your app: `firebase apphosting:backends:deploy`

Follow the prompts from the Firebase CLI to complete the deployment.
