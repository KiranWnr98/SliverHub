import {
  useState,
  useEffect,
  type FormEvent,
} from 'react';

import {
  Link,
  useNavigate,
  useLocation,
} from 'react-router-dom';

import {
  ArrowRight,
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
} from 'lucide-react';

import AnnouncementBar from '../../../components/AnnouncementBar/AnnouncementBar';
import Navbar from '../../../components/Navbar/Navbar';

import './login.css';

// =========================================
// DEMO ONLY - NOT SECURE FOR PRODUCTION
// =========================================

const ADMIN_EMAIL = 'admin@silverhub.com';
const ADMIN_PASSWORD = 'ChangeThisPassword';

const AUTH_EVENT = 'silverhub-auth-changed';

const ADMIN_LOGOUT_SUCCESS_KEY =
  'silverhub-admin-logout-success';

// =========================================
// CUSTOMER LOGIN COMPONENT
// =========================================

export default function CustomerLogin() {

  const [message, setMessage] = useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  // =========================================
  // ADMIN LOGOUT NOTIFICATION STATES
  // =========================================

  const [showLogoutSuccess, setShowLogoutSuccess] =
    useState(
      () =>
        sessionStorage.getItem(
          ADMIN_LOGOUT_SUCCESS_KEY
        ) === 'true'
    );

  const [isLogoutClosing, setIsLogoutClosing] =
    useState(false);

  // =========================================
  // NAVIGATION
  // =========================================

  const navigate = useNavigate();

  const location = useLocation();

  const from =
    (location.state as { from?: string } | null)?.from;

  // =========================================
  // ADMIN LOGOUT SUCCESS NOTIFICATION
  // =========================================

  useEffect(() => {

    if (!showLogoutSuccess) return;

    // Prevent notification from repeating
    // after page refresh.

    sessionStorage.removeItem(
      ADMIN_LOGOUT_SUCCESS_KEY
    );

    // Start slide-out animation

    const slideTimer = window.setTimeout(() => {
      setIsLogoutClosing(true);
    }, 2500);

    return () => {
      window.clearTimeout(slideTimer);
    };

  }, [showLogoutSuccess]);

  // =========================================
  // REMOVE NOTIFICATION AFTER ANIMATION
  // =========================================

  useEffect(() => {

    if (!isLogoutClosing) return;

    const removeTimer = window.setTimeout(() => {

      setShowLogoutSuccess(false);

      setIsLogoutClosing(false);

    }, 400);

    return () => {
      window.clearTimeout(removeTimer);
    };

  }, [isLogoutClosing]);

  // =========================================
  // HANDLE LOGIN FORM
  // =========================================

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    setMessage('');

    const formData = new FormData(
      event.currentTarget
    );

    const email = String(
      formData.get('email') ?? ''
    )
      .trim()
      .toLowerCase();

    const password = String(
      formData.get('password') ?? ''
    );

    // =========================================
    // VALIDATE LOGIN DETAILS
    // =========================================

    if (!email || !password) {

      setMessage(
        'Please enter your email and password.'
      );

      return;
    }

    // =========================================
    // ADMIN LOGIN
    // =========================================

    if (email === ADMIN_EMAIL.toLowerCase()) {

      if (password === ADMIN_PASSWORD) {

        // Clear previous customer login data

        localStorage.removeItem(
          'isLoggedIn'
        );

        sessionStorage.removeItem(
          'isLoggedIn'
        );

        sessionStorage.removeItem(
          'silverhub-demo-customer'
        );

        sessionStorage.removeItem(
          'silverhub-login-success'
        );

        // Clear previous admin logout notification

        sessionStorage.removeItem(
          ADMIN_LOGOUT_SUCCESS_KEY
        );

        // Save admin session

        sessionStorage.setItem(
          'silverhub-user',
          JSON.stringify({
            email,
            role: 'admin',
          })
        );

        // =====================================
        // ADMIN LOGIN SUCCESS NOTIFICATION
        // =====================================

        sessionStorage.setItem(
          'silverhub-admin-login-success',
          'true'
        );

        // Notify authentication changes

        window.dispatchEvent(
          new Event(AUTH_EVENT)
        );

        // Redirect to admin dashboard

        navigate('/admin/dashboard', {
          replace: true,
        });

        return;
      }

      // Incorrect admin password

      setMessage(
        'Incorrect admin password. Please try again.'
      );

      return;
    }

    // =========================================
    // CUSTOMER DEMO LOGIN
    // =========================================

    // Remove previous admin session

    sessionStorage.removeItem(
      'silverhub-user'
    );

    sessionStorage.removeItem(
      'silverhub-admin-login-success'
    );

    sessionStorage.removeItem(
      ADMIN_LOGOUT_SUCCESS_KEY
    );

    // Save customer details

    sessionStorage.setItem(
      'silverhub-demo-customer',
      JSON.stringify({ email })
    );

    // =========================================
    // ENABLE CUSTOMER LOGIN STATUS
    // =========================================

    localStorage.setItem(
      'isLoggedIn',
      'true'
    );

    // =========================================
    // CUSTOMER LOGIN SUCCESS NOTIFICATION
    // =========================================

    sessionStorage.setItem(
      'silverhub-login-success',
      'true'
    );

    // =========================================
    // NOTIFY ALL COMPONENTS
    //
    // Live Silver Rate
    // Wishlist
    // Jewellery Box
    // Navbar
    // Customer Account
    // =========================================

    window.dispatchEvent(
      new Event(AUTH_EVENT)
    );

    // =========================================
    // REDIRECT TO PREVIOUS PAGE
    // =========================================

    const redirectPath =
      typeof from === 'string' &&
      from.startsWith('/') &&
      !from.startsWith('//') &&
      !from.startsWith('/\\')
        ? from
        : '/';

    navigate(redirectPath, {
      replace: true,
    });
  }

  // =========================================
  // LOGIN PAGE UI
  // =========================================

  return (
    <div className="customer-login-page">

      {/* =====================================
          ADMIN LOGOUT SUCCESS NOTIFICATION
      ===================================== */}

      {showLogoutSuccess && (

        <div
          className={`admin-logout-success ${
            isLogoutClosing
              ? 'logout-slide-out'
              : ''
          }`}
          role="status"
          aria-live="polite"
        >

          <div className="logout-success-icon">

            <CheckCircle2
              size={25}
              strokeWidth={1.8}
            />

          </div>

          <div className="logout-success-content">

            <strong>
              Admin Logout Successful!
            </strong>

            <span>
              You have been successfully signed out.
            </span>

          </div>

          <button
            type="button"
            className="logout-success-close"
            onClick={() =>
              setIsLogoutClosing(true)
            }
            aria-label="Close notification"
          >

            <X size={18} />

          </button>

        </div>

      )}

      {/* =====================================
          STORE ANNOUNCEMENT
      ===================================== */}

      <AnnouncementBar />

      {/* =====================================
          STORE NAVIGATION
      ===================================== */}

      <Navbar />

      <main className="customer-login-main">

        <section className="customer-login-container">

          {/* =================================
              LEFT JEWELLERY IMAGE SECTION
          ================================= */}

          <div className="login-visual">

            <div className="login-image-overlay">

              <span className="login-image-eyebrow">

                THE BEAUTY OF 925 SILVER

              </span>

              <h2>

                Elegance that

                <br />

                lasts forever.

              </h2>

              <p>

                Discover timeless silver jewellery,
                crafted for your special moments.

              </p>

            </div>

          </div>

          {/* =================================
              RIGHT LOGIN FORM
          ================================= */}

          <div className="login-form-section">

            <div className="login-form-content">

              <div className="login-eyebrow">

                YOUR SILVERHUB

              </div>

              <h1>
                Welcome Back
              </h1>

              <p className="login-description">

                Sign in to explore your account,
                orders and saved details.

              </p>

              {/* =============================
                  LOGIN NOTICE
              ============================= */}

              <div className="login-demo-notice">

                <ShieldCheck size={23} />

                <div>

                  <strong>

                    Secure your SilverHub experience

                  </strong>

                  <p>

                    Sign in to access your customer
                    account or authorized admin workspace.

                  </p>

                </div>

              </div>

              {/* =============================
                  LOGIN FORM
              ============================= */}

              <form
                onSubmit={handleSubmit}
                className="customer-login-form"
              >

                {/* EMAIL ADDRESS */}

                <label htmlFor="customer-email">

                  <Mail size={17} />

                  Email address

                </label>

                <input
                  id="customer-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />

                {/* PASSWORD */}

                <label htmlFor="customer-password">

                  <Lock size={17} />

                  Password

                </label>

                <div className="login-password-wrapper">

                  <input
                    id="customer-password"
                    name="password"
                    type={
                      showPassword
                        ? 'text'
                        : 'password'
                    }
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />

                  {/* SHOW / HIDE PASSWORD */}

                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                    onClick={() =>
                      setShowPassword(
                        (previous) => !previous
                      )
                    }
                  >

                    {showPassword ? (

                      <EyeOff size={19} />

                    ) : (

                      <Eye size={19} />

                    )}

                  </button>

                </div>

                {/* FORGOT PASSWORD */}

                <div className="login-forgot-password">

                  <Link
                    to="/forgot-password"
                    className="forgot-password-link"
                  >

                    Forgot Password?

                  </Link>

                </div>

                {/* LOGIN BUTTON */}

                <button
                  className="customer-login-button"
                  type="submit"
                >

                  Sign in to your account

                  <ArrowRight size={19} />

                </button>

              </form>

              {/* =============================
                  LOGIN FEEDBACK
              ============================= */}

              {message && (

                <p
                  className="login-feedback"
                  role="status"
                >

                  {message}

                </p>

              )}

              {/* =============================
                  SIGNUP
              ============================= */}

              <div className="login-signup">

                <span>

                  New to Silver Hub?

                </span>

                <Link to="/signup">

                  Create an account

                </Link>

              </div>

              <p className="login-legal">

                Your SilverHub account experience
                starts here.

              </p>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}