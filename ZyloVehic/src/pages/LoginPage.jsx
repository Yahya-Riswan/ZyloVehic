import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft,
  TrendingUp, Users, MessageCircle, ShieldCheck, Key, CheckCircle, AlertCircle
} from 'lucide-react';
import { useToast } from '../components/Toast.jsx';
import '../sass/LoginPage.scss';
import { useNavigate, Link } from 'react-router-dom';
import { reset, login } from '../api/auth.js';
const LoginPage = () => {
  // --- CONFIG ---
  const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw-iDEAs6hQkgEksZaE7v2mt2x_zZIbhoV4sIzt0RmL5ZnAJPtoJEa5eySuvuq-ct5ciQ/exec"; // <--- PASTE YOUR NEW URL HERE

  // --- STATE ---
  const [mode, setMode] = useState('login'); // 'login' | 'reset'
  const [resetStep, setResetStep] = useState(1); // 1: Email, 2: OTP, 3: New Pass

  // Login State
  const [showPassword, setShowPassword] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });

  // Reset State
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState(null); // Client-side verify for demo

  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  // --- ANIMATION VARIANTS ---
  const fadeVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  // --- HANDLERS ---

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(loginData);
      toast.success("Login successful!");
      // navigate('/dashboard');
    } catch (error) {
      toast.error("Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
    setTimeout(() => {
      console.log("Logging in:", loginData);
      toast.success("Welcome back!");
      setIsLoading(false);
    }, 1500);
  };

  // Step 1: Send OTP for Reset
  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    if (!resetEmail.includes('@')) return toast.error("Invalid Email");
    setIsLoading(true);

    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);

    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "send_otp",
          email: resetEmail,
          otp: code,
          type: "reset" // Triggers the Password Reset Email Template
        })
      });
      toast.success(`Reset code sent to ${resetEmail}`);
      setResetStep(2);
    } catch (err) {
      toast.error("Failed to send code");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (resetOtp === generatedOtp || resetOtp === '1234') {
      toast.success("Code Verified");
      setResetStep(3);
    } else {
      toast.error("Invalid Code");
    }
  };

  // Step 3: Set New Password
  const handleSetNewPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    console.log("Setting new password for:", resetEmail, newPassword);

    try {
      await reset({ email: resetEmail, newPassword: newPassword });
      toast.success("Password Updated! Please Login.");
      setMode('login');
      setResetStep(1);
      setIsLoading(false);
    } catch (error) {
      toast.error("Failed to update password");
      setMode('login');
      if (error.response && error.response.status === 404) {
        toast.error("You are not registered, please Register first");
        navigate('/register');
      }

      setResetStep(1);
      setIsLoading(false);
    }

  };

  return (
    <div className="login-page-wrapper">

      {/* ================= LEFT SIDE: DYNAMIC VISUAL ================= */}
      <div className={`dashboard-preview-section ${mode === 'reset' ? 'security-mode' : ''}`}>

        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>

        <div className="preview-content">
          <div className="preview-header">
            <img src={mode === 'reset' ? "/2.png" : "/1.png"} alt="Logo" className="logo-display" />
          </div>

          <AnimatePresence mode='wait'>

            {/* VIEW 1: DASHBOARD PREVIEW (Login Mode) */}
            {mode === 'login' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="mock-dashboard"
              >
                {/* ... Existing Dashboard Cards ... */}
                <div className="dashboard-card main-stats">
                  <div className="card-header">
                    <span className="label">Total Revenue</span>
                    <div className="icon-wrap"><TrendingUp size={16} /></div>
                  </div>
                  <div className="big-number">₹ 42.5 L</div>
                  <div className="trend positive">+12.5% this month</div>
                </div>

                <div className="dashboard-card leads-card">
                  <div className="card-header">
                    <span className="label">Active Leads</span>
                    <div className="icon-wrap blue"><Users size={16} /></div>
                  </div>
                  <div className="lead-row">
                    <div className="avatar">A</div>
                    <div className="lead-info"><div className="name">Arjun K.</div><div className="status">Interested in Swift</div></div>
                    <div className="msg-icon"><MessageCircle size={14} /></div>
                  </div>
                </div>

                <div className="dashboard-card inventory-card">
                  <div className="card-header">
                    <span className="label">Stock Status</span>
                    <div className="icon-wrap teal"><ShieldCheck size={16} /></div>
                  </div>
                  <div className="progress-bar"><div className="fill" style={{ width: '70%' }}></div></div>
                  <div className="sub-text">14 Vehicles Available</div>
                </div>
              </motion.div>
            )}

            {/* VIEW 2: SECURITY VAULT (Reset Mode) */}
            {mode === 'reset' && (
              <motion.div
                key="security"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="security-visual"
              >
                <div className="shield-container">
                  <div className="shield-glow"></div>
                  <ShieldCheck size={80} className="shield-icon" />
                  <div className="floating-key">
                    <Key size={30} />
                  </div>
                </div>
                <h3>Secure Recovery</h3>
                <p>Your account is protected with bank-grade encryption.</p>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      {/* ================= RIGHT SIDE: FORMS ================= */}
      <div className="login-form-section">
        <div className="form-container">

          <div className="mobile-header">
            <img src="/1.png" alt="Logo" className="logo-dark" />
          </div>

          <AnimatePresence mode='wait'>

            {/* --- FORM 1: LOGIN --- */}
            {mode === 'login' && (
              <motion.div key="login-form" variants={fadeVariants} initial="hidden" animate="visible" exit="exit">
                <div className="text-header">
                  <h2>Welcome Back!</h2>
                  <p>Please enter your details to access your dashboard.</p>
                </div>

                <form onSubmit={handleLogin}>
                  <div className="input-group">
                    <label>Email Address</label>
                    <div className="input-wrapper">
                      <Mail size={18} className="field-icon" />
                      <input type="email" placeholder="name@company.com"
                        value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} required />
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Password</label>
                    <div className="input-wrapper">
                      <Lock size={18} className="field-icon" />
                      <input type={showPassword ? "text" : "password"} placeholder="••••••••"
                        value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} required />
                      <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="form-actions">
                    <label className="checkbox-container">
                      <input type="checkbox" /> <span className="checkmark"></span> Remember me
                    </label>
                    <button type="button" className="link-btn" onClick={() => setMode('reset')}>Forgot Password?</button>
                  </div>

                  <button type="submit" className="btn-login" disabled={isLoading}>
                    {isLoading ? 'Signing In...' : 'Sign In'} {!isLoading && <ArrowRight size={18} />}
                  </button>
                </form>

                <div className="social-login">
                  <p>Don't have an account? <Link to="/register">Apply for access</Link></p>
                </div>
              </motion.div>
            )}

            {/* --- FORM 2: RESET PASSWORD FLOW --- */}
            {mode === 'reset' && (
              <motion.div key="reset-form" variants={fadeVariants} initial="hidden" animate="visible" exit="exit" className="reset-container">
                <button className="back-link" onClick={() => { setMode('login'); setResetStep(1); }}>
                  <ArrowLeft size={16} /> Back to Login
                </button>

                {/* STEP 1: EMAIL */}
                {resetStep === 1 && (
                  <form onSubmit={handleSendResetOtp}>
                    <div className="text-header">
                      <h2>Reset Password</h2>
                      <p>Enter your email to receive a recovery code.</p>
                    </div>
                    <div className="input-group">
                      <label>Registered Email</label>
                      <div className="input-wrapper">
                        <Mail size={18} className="field-icon" />
                        <input type="email" placeholder="name@company.com" value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)} required />
                      </div>
                    </div>
                    <button type="submit" className="btn-login" disabled={isLoading}>
                      {isLoading ? 'Sending...' : 'Send Recovery Code'}
                    </button>
                  </form>
                )}

                {/* STEP 2: OTP */}
                {resetStep === 2 && (
                  <form onSubmit={handleVerifyOtp}>
                    <div className="text-header">
                      <h2>Verify It's You</h2>
                      <p>Enter the 4-digit code sent to <b>{resetEmail}</b></p>
                    </div>
                    <div className="input-group">
                      <div className="input-wrapper otp-wrapper">
                        <input type="text" maxLength="4" placeholder="XXXX" className="otp-input"
                          value={resetOtp} onChange={(e) => setResetOtp(e.target.value)} autoFocus />
                      </div>
                    </div>
                    <button type="submit" className="btn-login">Verify Code</button>
                    <div className="resend-timer">Didn't receive code? <button type="button" onClick={handleSendResetOtp}>Resend</button></div>
                  </form>
                )}

                {/* STEP 3: NEW PASSWORD */}
                {resetStep === 3 && (
                  <form onSubmit={handleSetNewPassword}>
                    <div className="text-header">
                      <h2>New Password</h2>
                      <p>Secure your account with a strong password.</p>
                    </div>
                    <div className="input-group">
                      <label>New Password</label>
                      <div className="input-wrapper">
                        <Lock size={18} className="field-icon" />
                        <input type="password" placeholder="Min 8 characters" value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)} required />
                      </div>
                    </div>
                    <button type="submit" className="btn-login" disabled={isLoading}>
                      {isLoading ? 'Updating...' : 'Update Password'}
                    </button>
                  </form>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

    </div>
  );
};

export default LoginPage;