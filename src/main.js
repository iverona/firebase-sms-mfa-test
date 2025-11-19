import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  multiFactor,
  PhoneAuthProvider,
  PhoneMultiFactorGenerator,
  RecaptchaVerifier,
  sendEmailVerification
} from "firebase/auth";
import { firebaseConfig } from "./firebase-config";
import './style.css';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// DOM Elements
const appState = {
  user: null,
  verificationId: null,
  resolver: null
};

const els = {
  authSection: document.getElementById('auth-section'),
  dashboardSection: document.getElementById('dashboard-section'),
  mfaChallengeSection: document.getElementById('mfa-challenge-section'),
  authForm: document.getElementById('auth-form'),
  emailInput: document.getElementById('email'),
  passwordInput: document.getElementById('password'),
  authBtn: document.getElementById('auth-btn'),
  tabLogin: document.getElementById('tab-login'),
  tabRegister: document.getElementById('tab-register'),
  message: document.getElementById('message'),
  loading: document.getElementById('loading'),
  userEmail: document.getElementById('user-email'),
  emailStatus: document.getElementById('email-status'),
  verifyEmailBtn: document.getElementById('verify-email-btn'),
  mfaStatus: document.getElementById('mfa-status'),
  logoutBtn: document.getElementById('logout-btn'),
  enrollMfaBtn: document.getElementById('enroll-mfa-btn'),
  enrollmentFlow: document.getElementById('enrollment-flow'),
  enrollStep1: document.getElementById('enroll-step-1'),
  enrollStep2: document.getElementById('enroll-step-2'),
  phoneNumberInput: document.getElementById('phone-number'),
  sendCodeBtn: document.getElementById('send-code-btn'),
  enrollCodeInput: document.getElementById('enroll-code'),
  verifyEnrollBtn: document.getElementById('verify-enroll-btn'),
  mfaChallengeForm: document.getElementById('mfa-challenge-form'),
  mfaCodeInput: document.getElementById('mfa-code'),
  mfaPhoneHint: document.getElementById('mfa-phone-hint'),
  recaptchaContainer: 'recaptcha-container'
};

let isLoginMode = true;
let recaptchaVerifier;

// UI Helpers
const showMessage = (msg, type = 'error') => {
  els.message.textContent = msg;
  els.message.className = `message ${type}`;
  els.message.classList.remove('hidden');
  setTimeout(() => els.message.classList.add('hidden'), 5000);
};

const setLoading = (isLoading) => {
  if (isLoading) els.loading.classList.remove('hidden');
  else els.loading.classList.add('hidden');
};

// Recaptcha Setup
const setupRecaptcha = () => {
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(auth, els.recaptchaContainer, {
      'size': 'normal'
    });
    recaptchaVerifier.render();
  }
};

// Auth State Listener
onAuthStateChanged(auth, (user) => {
  appState.user = user;
  setLoading(false);

  if (user) {
    showDashboard(user);
  } else {
    // If we have a resolver, we are in the middle of MFA challenge, don't show login
    if (!appState.resolver) {
      showAuth();
    }
  }
});

const showAuth = () => {
  els.authSection.classList.remove('hidden');
  els.dashboardSection.classList.add('hidden');
  els.mfaChallengeSection.classList.add('hidden');
};

const showDashboard = (user) => {
  els.authSection.classList.add('hidden');
  els.dashboardSection.classList.remove('hidden');
  els.mfaChallengeSection.classList.add('hidden');
  els.userEmail.textContent = user.email;

  // Check Email Verification Status
  if (user.emailVerified) {
    els.emailStatus.textContent = 'Verified';
    els.emailStatus.className = 'badge enabled';
    els.verifyEmailBtn.classList.add('hidden');
  } else {
    els.emailStatus.textContent = 'Not Verified';
    els.emailStatus.className = 'badge';
    els.verifyEmailBtn.classList.remove('hidden');
  }

  // Check MFA status
  const enrolledFactors = multiFactor(user).enrolledFactors;
  if (enrolledFactors.length > 0) {
    els.mfaStatus.textContent = 'Enabled (SMS)';
    els.mfaStatus.className = 'badge enabled';
    els.enrollMfaBtn.classList.add('hidden');
  } else {
    els.mfaStatus.textContent = 'Disabled';
    els.mfaStatus.className = 'badge';
    els.enrollMfaBtn.classList.remove('hidden');
  }
};

// Event Listeners
els.tabLogin.addEventListener('click', () => {
  isLoginMode = true;
  els.tabLogin.classList.add('active');
  els.tabRegister.classList.remove('active');
  els.authBtn.textContent = 'Login';
});

els.tabRegister.addEventListener('click', () => {
  isLoginMode = false;
  els.tabRegister.classList.add('active');
  els.tabLogin.classList.remove('active');
  els.authBtn.textContent = 'Register';
});

els.authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = els.emailInput.value;
  const password = els.passwordInput.value;

  setLoading(true);
  try {
    if (isLoginMode) {
      await signInWithEmailAndPassword(auth, email, password);
    } else {
      await createUserWithEmailAndPassword(auth, email, password);
    }
  } catch (error) {
    if (error.code === 'auth/multi-factor-auth-required') {
      // Handle MFA Challenge
      appState.resolver = error.resolver;
      const hints = appState.resolver.hints;
      els.mfaPhoneHint.textContent = hints[0].phoneNumber; // Show hint

      // Initialize recaptcha for verification
      setupRecaptcha();
      const phoneInfoOptions = {
        multiFactorHint: hints[0],
        session: appState.resolver.session
      };

      const phoneAuthProvider = new PhoneAuthProvider(auth);
      try {
        appState.verificationId = await phoneAuthProvider.verifyPhoneNumber(phoneInfoOptions, recaptchaVerifier);

        // Switch UI to MFA Challenge
        els.authSection.classList.add('hidden');
        els.mfaChallengeSection.classList.remove('hidden');
      } catch (mfaError) {
        showMessage(mfaError.message);
      }
    } else {
      showMessage(error.message);
    }
  } finally {
    setLoading(false);
  }
});

els.logoutBtn.addEventListener('click', () => signOut(auth));

els.verifyEmailBtn.addEventListener('click', async () => {
  setLoading(true);
  try {
    await sendEmailVerification(appState.user);
    showMessage('Verification email sent! Please check your inbox.', 'success');
  } catch (error) {
    showMessage(error.message);
  } finally {
    setLoading(false);
  }
});

// MFA Enrollment
els.enrollMfaBtn.addEventListener('click', () => {
  if (!appState.user.emailVerified) {
    showMessage('You must verify your email before enrolling in MFA.');
    return;
  }
  els.enrollmentFlow.classList.remove('hidden');
  setupRecaptcha();
});

els.sendCodeBtn.addEventListener('click', async () => {
  const phoneNumber = els.phoneNumberInput.value;
  if (!phoneNumber) return showMessage('Please enter a phone number');

  setLoading(true);
  try {
    const session = await multiFactor(appState.user).getSession();
    const phoneOptions = {
      phoneNumber: phoneNumber,
      session: session
    };

    const phoneAuthProvider = new PhoneAuthProvider(auth);
    appState.verificationId = await phoneAuthProvider.verifyPhoneNumber(phoneOptions, recaptchaVerifier);

    els.enrollStep1.classList.add('hidden');
    els.enrollStep2.classList.remove('hidden');
    showMessage('Code sent!', 'success');
  } catch (error) {
    if (error.code === 'auth/requires-recent-login') {
      const shouldReauth = confirm('For security, you need to log in again before enrolling MFA. Click OK to log out and log back in.');
      if (shouldReauth) {
        await signOut(auth);
      }
    } else if (error.code === 'auth/unverified-email') {
      showMessage('Email not verified. Please verify your email first.');
    } else {
      showMessage(error.message);
    }
  } finally {
    setLoading(false);
  }
});

els.verifyEnrollBtn.addEventListener('click', async () => {
  const code = els.enrollCodeInput.value;
  if (!code) return showMessage('Enter code');

  setLoading(true);
  try {
    const cred = PhoneAuthProvider.credential(appState.verificationId, code);
    const multiFactorAssertion = PhoneMultiFactorGenerator.assertion(cred);

    await multiFactor(appState.user).enroll(multiFactorAssertion, "SMS");

    showMessage('MFA Enabled successfully!', 'success');
    els.enrollmentFlow.classList.add('hidden');
    showDashboard(appState.user); // Refresh UI
  } catch (error) {
    showMessage(error.message);
  } finally {
    setLoading(false);
  }
});

// MFA Challenge Verification
els.mfaChallengeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = els.mfaCodeInput.value;

  setLoading(true);
  try {
    const cred = PhoneAuthProvider.credential(appState.verificationId, code);
    const multiFactorAssertion = PhoneMultiFactorGenerator.assertion(cred);

    await appState.resolver.resolveSignIn(multiFactorAssertion);
    appState.resolver = null; // Clear resolver
    // Auth state listener will trigger and show dashboard
  } catch (error) {
    showMessage(error.message);
  } finally {
    setLoading(false);
  }
});
