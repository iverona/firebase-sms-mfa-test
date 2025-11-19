# tef-sms-2fa-tests

A lightweight test application designed to demonstrate and verify Firebase SMS Multi-Factor Authentication (MFA) implementation. Built with [Vite](https://vitejs.dev/) and Vanilla JavaScript.

## Features

-   **Authentication**:
    -   User Registration and Login with Email & Password.
    -   Session management using Firebase Auth.
-   **Email Verification**:
    -   Flow to send and verify email addresses.
    -   Enforced check for email verification before MFA enrollment.
-   **Multi-Factor Authentication (MFA)**:
    -   **SMS Enrollment**: Securely link a phone number to a user account.
    -   **SMS Verification**: Challenge-response flow for sign-in using SMS codes.
    -   **ReCAPTCHA**: Integrated invisible ReCAPTCHA for secure phone number verification.
-   **Dashboard**:
    -   Protected view accessible only after successful login.
    -   Displays user status, email verification state, and MFA enrollment status.

## Prerequisites

Before you begin, ensure you have the following:

-   **Node.js** (Latest LTS version recommended)
-   A **Firebase Project** with the following enabled in the console:
    -   **Authentication**:
        -   Sign-in method: **Email/Password**
        -   Sign-in method: **Phone** (Enable SMS Multi-factor Authentication if available/required by your plan)
    -   **Firestore/Database** (Optional, if your app expands to store user data)

## Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd tef-sms-2fa-tests
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

## Configuration

1.  **Set up Environment Variables:**
    Copy the example environment file to create your local configuration.
    ```bash
    cp .env.example .env
    ```

2.  **Update `.env`:**
    Open the `.env` file and populate it with your Firebase project configuration keys. You can find these in your Firebase Console under **Project Settings > General > Your apps**.

    ```env
    VITE_FIREBASE_API_KEY=your_api_key
    VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
    VITE_FIREBASE_PROJECT_ID=your_project_id
    VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
    VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
    VITE_FIREBASE_APP_ID=your_app_id
    VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
    ```

## Usage

### Development Server
Start the local development server with hot reload:
```bash
npm run dev
```
Access the app at `http://127.0.0.1:5173`.

> [!IMPORTANT]
> You must use `127.0.0.1` instead of `localhost` for Firebase Authentication to work correctly in this development environment.

### Production Build
Build the application for production:
```bash
npm run build
```
Preview the production build locally:
```bash
npm run preview
```

## Project Structure

-   `src/main.js`: Main application logic, handling Auth flows, UI updates, and Event listeners.
-   `src/firebase-config.js`: Firebase initialization and configuration.
-   `src/style.css`: Application styling.
-   `index.html`: Main HTML entry point.

## Technologies

-   [Vite](https://vitejs.dev/) - Next Generation Frontend Tooling
-   [Firebase Authentication](https://firebase.google.com/docs/auth) - Backend-as-a-Service for Auth
-   Vanilla JavaScript - Core logic without framework overhead
