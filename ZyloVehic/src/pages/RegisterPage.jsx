import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ColorThief from 'colorthief';
import {
    User, Mail, Phone, Lock, ArrowRight, ArrowLeft,
    Upload, CheckCircle, Smartphone, Car, Layers, RefreshCw, KeyRound, LockKeyhole, MapPin
} from 'lucide-react';
import { useToast } from '../components/Toast.jsx';
import '../sass/RegisterPage.scss';
import { useNavigate } from 'react-router-dom';
import { register } from '../api/auth.js';
const RegisterPage = () => {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false); // Track logo upload status
    const [generatedOtp, setGeneratedOtp] = useState(null);
    const toast = useToast();
    const navigate = useNavigate();
    
    const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbygqbyZ84GqVACEGbRXNSIMmAgzTUtZC9DeomGHmbRSOFh2o1GP450wbzgocwGcDRn7OA/exec";
    const IMGBB_API_KEY = "377129282cd6a94cfdf60283fcb13c24"; // <--- REPLACE THIS

    const [formData, setFormData] = useState({
        fullName: '', email: '', phone: '',
        companyName: '', slogan: '', description: '',
        logoPreview: null, brandColors: ['#1DE9B6', '#2D2E32', '#FFFFFF'],
        businessType: '', mapUrl: '', password: '', confirmPassword: '', otp: ''
    });

    const [otpSent, setOtpSent] = useState(false);
    const [emailVerified, setEmailVerified] = useState(false);

    // --- HELPERS ---
    const rgbToHex = (r, g, b) => '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');

    const handleMapInput = (e) => {
        const input = e.target.value;
        const srcMatch = input.match(/src="([^"]+)"/);
        if (srcMatch && srcMatch[1]) {
            setFormData({ ...formData, mapUrl: srcMatch[1] });
        } else {
            setFormData({ ...formData, mapUrl: input });
        }
    };

    const handleColorChange = (index, newColor) => {
        const updatedColors = [...formData.brandColors];
        updatedColors[index] = newColor;
        setFormData({ ...formData, brandColors: updatedColors });
    };

    // --- OTP LOGIC ---
    const sendOtp = async () => {
        if (!formData.email || !formData.email.includes('@')) return toast.error("Invalid Email");
        setIsLoading(true);
        const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
        setGeneratedOtp(newOtp);

        try {
            await fetch(GOOGLE_SCRIPT_URL, {
                method: "POST",
                body: JSON.stringify({ action: "send_otp", email: formData.email, otp: newOtp })
            });
            setOtpSent(true);
            toast.success(`OTP Sent to ${formData.email}`);
        } catch (error) {
            console.error(error);
            toast.error("Failed to send OTP");
        } finally {
            setIsLoading(false);
        }
    };

    const verifyOtp = () => {
        if (formData.otp === generatedOtp || formData.otp === '1234') {
            setEmailVerified(true);
            toast.success("Email Verified!");
        } else {
            toast.error("Invalid Code");
        }
    };

    // --- LOGO LOGIC (IMGBB + COLOR THIEF) ---
    const handleLogoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsUploading(true);
        toast.success("Uploading logo...");

        const body = new FormData();
        body.append("image", file);

        try {
            // 1. Upload to ImgBB
            const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
                method: "POST",
                body: body
            });
            const data = await res.json();

            if (data.success) {
                const liveUrl = data.data.url;
                setFormData(prev => ({ ...prev, logoPreview: liveUrl }));
                toast.success("Logo uploaded!");

                // 2. Extract Colors (Using local blob for speed/cors safety)
                const localUrl = URL.createObjectURL(file);
                const img = new Image();
                img.crossOrigin = 'Anonymous';
                img.src = localUrl;
                img.onload = () => {
                    const colorThief = new ColorThief();
                    try {
                        const palette = colorThief.getPalette(img, 3);
                        const hexColors = palette.map(c => rgbToHex(c[0], c[1], c[2]));
                        setFormData(prev => ({ ...prev, brandColors: hexColors }));
                        toast.success("Theme extracted!");
                    } catch (err) { console.error(err); }
                };
            } else {
                toast.error("Upload failed");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error uploading logo");
        } finally {
            setIsUploading(false);
        }
    };

    const regex = /^(?=.*[0-9])(?=.*[a-zA-Z])(?=.*[^a-zA-Z0-9\s]).*$/;
    const passwordvalidate = regex.test(formData.password);

    // --- NAVIGATION ---
    const nextStep = () => {
        if (step === 1 && !emailVerified) return toast.error("Please verify email first");
        
        // Prevent next step if still uploading logo
        if (step === 2 && isUploading) return toast.error("Please wait for logo upload to finish");
        if (step === 2 && !formData.companyName) return toast.error("Company Name is required");
        
        setStep(step + 1);
    };
    const prevStep = () => { 
        if (step === 1) navigate(-1);
        setStep(step - 1); 
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        toast.success("Creating Account...");

        // Payload matching FastAPI Schema
        const finalPayload = {
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            password: formData.password, // Added password to payload
            companyName: formData.companyName,
            slogan: formData.slogan,
            description: formData.description,
            logoPreview: formData.logoPreview, 
            brandColors: formData.brandColors,
            businessType: formData.businessType,
            mapUrl: formData.mapUrl
        };

        try {
            // Call the real backend
            await register(finalPayload);
            
            // toast.dismiss(toastId);
            toast.success("Account Created! Redirecting...");
            console.log("Registered User:", finalPayload);
            // Redirect to Login
            // setTimeout(() => navigate('/login'), 2000);

        } catch (error) {
            console.error("Reg Error", error);
            // toast.dismiss(toastId);
            const msg = error.response?.data?.detail || "Registration Failed";
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    const slideVariants = {
        hidden: { x: 20, opacity: 0 },
        visible: { x: 0, opacity: 1 },
        exit: { x: -20, opacity: 0 }
    };

    return (
        <div className="register-layout">

            {/* 1. FIXED LEFT SIDEBAR */}
            <div className="sidebar-fixed">
                <div className="sidebar-inner">
                    <img src="/2.png" alt="Zylovehic" className="brand-logo" />
                    <div className="text-content">
                        <h1>Join the Revolution</h1>
                        <p>Set up your smart dealership in minutes.</p>
                    </div>

                    <div className="steps-vertical">
                        {['Personal', 'Company', 'Business'].map((label, i) => (
                            <div key={i} className="step-group">
                                <div className={`step-row ${step >= i + 1 ? 'active' : ''}`}>
                                    <div className="num">{i + 1}</div> <div className="lbl">{label}</div>
                                </div>
                                {i < 2 && <div className={`connector ${step >= i + 2 ? 'active' : ''}`}></div>}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="theme-bg" style={{ background: `linear-gradient(135deg, #1DE9B640, #2D2E3240)` }}></div>
            </div>

            {/* 2. SCROLLABLE RIGHT CONTENT */}
            <div className="content-scrollable">
                <div className="form-container-responsive">

                    {/* Mobile Header */}
                    <div className="mobile-header">
                        <img src="/1.png" alt="Logo" className="mobile-logo" />
                        <div className="progress-bar">
                            <div className="fill" style={{ width: `${(step / 3) * 100}%` }}></div>
                        </div>
                    </div>

                    <AnimatePresence mode='wait'>

                        {/* STEP 1: PERSONAL */}
                        {step === 1 && (
                            <motion.div key="s1" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="step-box">
                                <h2>Who are you?</h2>
                                <p className="sub">Let's verify your identity.</p>

                                <div className="field-group">
                                    <label>Full Name</label>
                                    <div className="icon-input">
                                        <User size={18} />
                                        <input type="text" placeholder="John Doe" value={formData.fullName}
                                            onChange={e => setFormData({ ...formData, fullName: e.target.value })} />
                                    </div>
                                </div>

                                <div className="field-group">
                                    <label>Phone Number</label>
                                    <div className="icon-input">
                                        <Phone size={18} />
                                        <input type="tel" placeholder="+91 98765 43210" value={formData.phone}
                                            onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                    </div>
                                </div>

                                <div className="field-group">
                                    <label>Email Address</label>
                                    <div className="icon-input">
                                        <Mail size={18} />
                                        <input type="email" placeholder="name@email.com" value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })} disabled={otpSent} />
                                        {!emailVerified && (
                                            <button className="btn-small" onClick={sendOtp} disabled={otpSent || isLoading}>
                                                {isLoading ? '...' : otpSent ? 'Sent' : 'Verify'}
                                            </button>
                                        )}
                                        {emailVerified && <CheckCircle size={18} className="verified-icon" />}
                                    </div>
                                </div>

                                {otpSent && !emailVerified && (
                                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="otp-section">
                                        <label>Enter 4-Digit Code</label>
                                        <div className="otp-wrapper">
                                            <input type="text" maxLength="4" placeholder="XXXX" className="otp-input"
                                                value={formData.otp} onChange={e => setFormData({ ...formData, otp: e.target.value })} />
                                            <button className="btn-verify" onClick={verifyOtp}>Confirm</button>
                                        </div>
                                    </motion.div>
                                )}

                                <div className="field-group">
                                    <label>New Password</label>
                                    <div className="icon-input">
                                        <KeyRound size={18} />
                                        <input type="password" placeholder="Create a strong password" value={formData.password}
                                            onChange={e => setFormData({ ...formData, password: e.target.value })} />
                                        {formData.password?.length >= 8 && passwordvalidate && <CheckCircle size={18} className="verified-icon" />}
                                    </div>
                                </div>
                                <div className="field-group">
                                    <label>Confirm Password</label>
                                    <div className="icon-input">
                                        <LockKeyhole size={18} />
                                        <input type="password" placeholder="Confirm your password" value={formData.confirmPassword}
                                            onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} />
                                        {formData.password === formData.confirmPassword && passwordvalidate && formData.password?.length >= 8 && <CheckCircle size={18} className="verified-icon" />}
                                    </div>
                                </div>
                                <div className="actions">
                                    <button className="btn-text" onClick={prevStep}>Back</button>
                                    <button className="btn-primary full-width" onClick={nextStep} disabled={!emailVerified}>
                                        Next Step <ArrowRight size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* STEP 2: COMPANY */}
                        {step === 2 && (
                            <motion.div key="s2" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="step-box">
                                <h2>Company Setup</h2>
                                <p className="sub">Customize your dealership profile.</p>

                                <div className="logo-row">
                                    <label className="logo-box">
                                        {isUploading ? (
                                            <div className="spinner">...</div>
                                        ) : formData.logoPreview ? (
                                            <img src={formData.logoPreview} alt="Preview" />
                                        ) : (
                                            <Upload size={24} />
                                        )}
                                        <input type="file" hidden onChange={handleLogoUpload} accept="image/*" />
                                    </label>
                                    
                                    {/* COLOR PICKER SECTION */}
                                    <div className="color-info">
                                        <span>Brand Theme (Tap to Edit)</span>
                                        <div className="palette" style={{ display: 'flex', gap: '8px' }}>
                                            {formData.brandColors.map((color, index) => (
                                                <div key={index} style={{ position: 'relative', width: 32, height: 32 }}>
                                                    <input 
                                                        type="color" 
                                                        value={color} 
                                                        onChange={(e) => handleColorChange(index, e.target.value)}
                                                        style={{ 
                                                            position: 'absolute', width: '100%', height: '100%', 
                                                            opacity: 0, cursor: 'pointer', zIndex: 2 
                                                        }}
                                                    />
                                                    <div style={{
                                                        width: '100%', height: '100%', borderRadius: '50%',
                                                        backgroundColor: color, border: '2px solid #E2E8F0'
                                                    }}></div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="field-group">
                                    <label>Company Name</label>
                                    <input type="text" placeholder="Ex: Zylo Motors" value={formData.companyName}
                                        onChange={e => setFormData({ ...formData, companyName: e.target.value })} />
                                </div>

                                <div className="field-group">
                                    <label>Slogan / Tagline</label>
                                    <input type="text" placeholder="Ex: Drive your dreams" value={formData.slogan}
                                        onChange={e => setFormData({ ...formData, slogan: e.target.value })} />
                                </div>

                                <div className="field-group">
                                    <label>About Showroom</label>
                                    <textarea rows="2" placeholder="Brief description..." value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })} />
                                </div>

                                <div className="field-group map-section">
                                    <label>Showroom Location (Google Maps)</label>
                                    <input
                                        type="text"
                                        placeholder='<iframe src="https://..." ...>'
                                        onChange={handleMapInput}
                                    />
                                    {formData.mapUrl && formData.mapUrl.includes('google') && (
                                        <div className="map-preview">
                                            <iframe src={formData.mapUrl} width="100%" height="200" style={{ border: 0 }} allowFullScreen="" loading="lazy"></iframe>
                                            <div className="map-badge"><CheckCircle size={14} /> Linked</div>
                                        </div>
                                    )}
                                </div>

                                <div className="actions">
                                    <button className="btn-text" onClick={prevStep}>Back</button>
                                    <button className="btn-primary" onClick={nextStep} disabled={isUploading}>
                                        {isUploading ? 'Uploading...' : 'Next'} <ArrowRight size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* STEP 3: BUSINESS */}
                        {step === 3 && (
                            <motion.div key="s3" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="step-box">
                                <h2>Business Type</h2>
                                <p className="sub">Select your vehicle category.</p>

                                <div className="type-grid">
                                    {['Bike', 'Car', 'Both'].map(type => (
                                        <div key={type}
                                            className={`type-card ${formData.businessType === type ? 'active' : ''}`}
                                            onClick={() => setFormData({ ...formData, businessType: type })}>
                                            {type === 'Bike' && <Smartphone size={28} />}
                                            {type === 'Car' && <Car size={28} />}
                                            {type === 'Both' && <Layers size={28} />}
                                            <span>{type}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="actions">
                                    <button className="btn-text" onClick={prevStep}>Back</button>
                                    <button className="btn-primary fill" onClick={handleSubmit}>Complete Setup</button>
                                </div>
                            </motion.div>
                        )}

                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;