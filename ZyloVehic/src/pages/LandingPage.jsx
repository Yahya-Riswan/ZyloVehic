import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Check, Zap, BarChart3, ShieldCheck, 
  MessageCircle, Share2, Bot, Users, Instagram, Facebook 
} from 'lucide-react';
import dbs from '../assets/firebase';
import { useToast } from '../components/Toast.jsx';
import '../sass/LandingPage.scss'; // Import your Sass file here
import { useNavigate } from 'react-router-dom';
const LandingPage = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      dbs.addDocument('earlyAccess', email, { email, timestamp: Date.now() })
        .then(() => {
          console.log('Email saved:', email);
          toast.success("Welcome to Zylovehic!");
          setIsSubmitted(true);
        })
        .catch((error) => {
          console.error('Error saving email:', error);
          toast.error("Failed to submit. Please try again.");
        });
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: "spring", stiffness: 80 }
    }
  };

  return (
    <div className="landing-page">
      
      {/* ---------------- HERO SECTION ---------------- */}
      <div className="hero-section">
        {/* Background Blobs */}
        <div className="blob blob-teal"></div>
        <div className="blob blob-slate"></div>

        <div className="container">
          <motion.nav 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="navbar"
          >
            {/* LOGO */}
            <img src="/1.png" alt="Zylovehic Logo" className="logo" />
            
            <div className="nav-actions">
              <button 
                className="btn-outline" 
                onClick={()=>{navigate('/login')}}
              >
                Login / Register
              </button>
            </div>
          </motion.nav>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="hero-content"
          >
            <motion.div variants={itemVariants} className="badge">
              <span className="ping-wrapper">
                <span className="ping-dot"></span>
                <span className="dot"></span>
              </span>
              AI-Powered ERP for Used Vehicle Dealers
            </motion.div>

            <motion.h1 variants={itemVariants} className="headline">
              One Dashboard to Rule <br className="break-desktop" />
              <span className="gradient-text">Every Sale & Social Lead.</span>
            </motion.h1>
            
            <motion.p variants={itemVariants} className="subheadline">
              Stop juggling apps. Zylovehic is the first AI ERP that combines <strong>Inventory Management</strong> with <strong>Social Media Automation</strong>. Post cars, chat with leads, and close deals—all from one place.
            </motion.p>

            {/* Email Capture / Register */}
            <motion.div variants={itemVariants} className="email-capture">
              {!isSubmitted ? (
                <form onSubmit={handleSubmit} className="register-form">
                   <div className="glow-effect"></div>
                   <div className="input-wrapper">
                    <input 
                      type="email" 
                      placeholder="Enter your email to register" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn-join">
                      Join <ArrowRight size={18} />
                    </button>
                   </div>
                </form>
              ) : (
                <div className="success-message">
                  <Check size={20} /> <strong>You're registered!</strong>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* ---------------- FEATURES GRID ---------------- */}
      <div className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Complete Social Command Center</h2>
            <p>We don't just manage stock. We bring the customers to you.</p>
          </div>

          <div className="features-grid">
            
            {/* Feature 1 */}
            <div className="feature-card">
              <div className="icon-box blue">
                <Users size={24} />
              </div>
              <h3>Unified Lead Hub</h3>
              <p>
                Never miss a customer. All your inquiries from <strong>WhatsApp, Instagram, and Facebook</strong> land in one single, organized dashboard.
              </p>
              <div className="social-icons">
                <MessageCircle size={16} /> <Instagram size={16} /> <Facebook size={16} />
              </div>
            </div>

            {/* Feature 2 */}
            <div className="feature-card">
              <div className="icon-box purple">
                <Share2 size={24} />
              </div>
              <h3>1-Click Auto Posting</h3>
              <p>
                Upload a vehicle to your inventory once, and our AI automatically formats and posts it to <strong>Marketplace, Instagram Stories, and WhatsApp Status</strong> instantly.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="feature-card">
              <div className="icon-box teal">
                <Bot size={24} />
              </div>
              <h3>24/7 AI Sales Agents</h3>
              <p>
                Smart chatbots that live in your WhatsApp and Instagram DMs. They handle price inquiries, send vehicle photos, and schedule test drives while you sleep.
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* ---------------- ERP CAPABILITIES ---------------- */}
      <div className="erp-section">
        <div className="container">
          <div className="erp-layout">
            <div className="erp-text">
               <h2>Plus, a World-Class ERP Engine</h2>
               <div className="erp-list">
                 <div className="erp-item">
                   <div className="erp-icon"><ShieldCheck size={20} /></div>
                   <div>
                     <h4>Inventory Management</h4>
                     <p>Track purchase price, repairs, and profit margins per vehicle.</p>
                   </div>
                 </div>
                 <div className="erp-item">
                   <div className="erp-icon"><Zap size={20} /></div>
                   <div>
                     <h4>Auto-Invoicing</h4>
                     <p>Generate professional PDF bills and sales agreements in seconds.</p>
                   </div>
                 </div>
                 <div className="erp-item">
                   <div className="erp-icon"><BarChart3 size={20} /></div>
                   <div>
                     <h4>Profit Analytics</h4>
                     <p>Know exactly which cars are making you money.</p>
                   </div>
                 </div>
               </div>
            </div>
            
            {/* Visual Graphic */}
            <div className="erp-graphic">
               <div className="floating-notification">
                  <span>New Lead! 💬</span>
               </div>
               <div className="skeleton-loader">
                  <div className="line long"></div>
                  <div className="line short"></div>
                  <div className="line medium"></div>
               </div>
               <div className="chat-preview">
                  <div className="chat-header">
                    <div className="avatar"><MessageCircle size={16}/></div>
                    <div className="status">WhatsApp Bot Active</div>
                  </div>
                  <div className="chat-msg">"Hello! Yes, the 2018 Swift is available. Would you like to see photos?"</div>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="footer">
        <p>&copy; 2026 Zylovehic. Automating the Drive.</p>
      </footer>

    </div>
  );
};

export default LandingPage;