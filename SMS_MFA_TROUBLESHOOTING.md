# Common Reasons for Firebase SMS MFA Failures

If you are encountering issues with Firebase SMS Multi-Factor Authentication (MFA), check the following common pitfalls.

## 1. Billing & Platform Requirements
*   **Blaze Plan Required**: SMS authentication requires the Firebase project to be on the **Blaze (Pay-as-you-go)** plan. It will not work on the Spark (Free) plan.
*   **Identity Platform**: You must upgrade to **Google Cloud Identity Platform** in the Firebase Console (Authentication > Settings).

## 2. Configuration in Firebase Console
*   **Enable SMS MFA**: In **Authentication > Sign-in method > Phone**, ensure the checkbox for **"SMS Multi-factor Authentication"** is checked. Enabling "Phone" sign-in alone is not enough.
*   **Authorized Domains**: In **Authentication > Settings > Authorized Domains**, ensure your domain is listed.
    *   **Crucial for Localhost**: Add both `localhost` AND `127.0.0.1`. reCAPTCHA often treats these as different domains.

## 3. reCAPTCHA Configuration (The #1 Cause of Errors)
SMS MFA uses reCAPTCHA Enterprise to prevent abuse.
*   **Key Creation**: When you enable Phone/SMS auth, Firebase tries to auto-provision a reCAPTCHA key. If this fails (e.g., API disabled), no key exists.
    *   *Fix*: Toggle Phone auth off/on to retry, or manually create a key in Google Cloud Console > Security > reCAPTCHA Enterprise.
*   **Domain Allowlist**: The reCAPTCHA key must have your domain allowed.
    *   Check **Google Cloud Console > Security > reCAPTCHA Enterprise**. Click your key and ensure `localhost` and `127.0.0.1` are in the **Domain Verification** list.
*   **API Key Restrictions**: Your Firebase API Key (in Google Cloud Console > Credentials) must NOT restrict the **Identity Toolkit API** or **Token Service API**.

## 4. Code & Logic
*   **Email Verification**: Users usually cannot enroll in MFA if their email is not verified (`auth/unverified-email`).
*   **Recent Login Required**: Enrollment is a sensitive action. If the user's session is old, you will get `auth/requires-recent-login`. You must force the user to re-authenticate (logout/login).

## 5. Testing Tips
*   **Use Test Numbers**: In **Authentication > Sign-in method > Phone > Phone numbers for testing**, add a dummy number (e.g., `+1 555 555 5555`).
    *   **Why?** Test numbers **bypass reCAPTCHA**.
    *   If Test Number works but Real Number fails -> **It is 100% a reCAPTCHA/Domain configuration issue.**
    *   If Test Number fails -> **It is a Billing or Identity Platform issue.**
