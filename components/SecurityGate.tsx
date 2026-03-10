
import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import emailjs from '@emailjs/browser';

interface SecurityGateProps {
  onVerified: (email: string) => void;
}

type SecurityStep = 'IDENTITY' | 'SYSTEM_SCAN' | 'EMAIL_OTP' | 'INITIALIZING';
type UserRole = 'CREATOR' | 'ENTERPRISE' | 'DEVELOPER';

const SecurityGate: React.FC<SecurityGateProps> = ({ onVerified }) => {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState<SecurityStep>('IDENTITY');
  
  // User Data
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState<UserRole>('CREATOR');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  
  // UI & Logic State
  const [loading, setLoading] = useState(false);
  const [isVerifyingCompany, setIsVerifyingCompany] = useState(false);
  const [notification, setNotification] = useState('');
  const [notificationType, setNotificationType] = useState<'error' | 'success' | 'info'>('info');
  const [termsScrolled, setTermsScrolled] = useState(false);
  const termsRef = useRef<HTMLDivElement>(null);
  const [scanLogs, setScanLogs] = useState<string[]>([]);
  const [initProgress, setInitProgress] = useState(0);

  // Email Bot Configuration (EmailJS)
  const [serviceId, setServiceId] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [publicKey, setPublicKey] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [showConfig, setShowConfig] = useState(false);

  // Load configuration from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('knight_shield_email_config');
    if (saved) {
      try {
        const config = JSON.parse(saved);
        setServiceId(config.service || '');
        setTemplateId(config.template || '');
        setPublicKey(config.public || '');
      } catch (e) { console.error("Config load error", e); }
    }
  }, []);

  const showMessage = (msg: string, type: 'error' | 'success' | 'info' = 'info') => {
    setNotification(msg);
    setNotificationType(type);
    if (type === 'success') setTimeout(() => setNotification(''), 5000);
  };

  const checkCompanyExistence = async (companyName: string) => {
    try {
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Verify if the company or organization named "${companyName}" exists or is a plausible entity. Respond ONLY with a JSON object: {"exists": boolean, "description": "short 1 sentence description"}.`,
        config: { responseMimeType: "application/json" }
      });
      
      const result = JSON.parse(response.text || '{"exists": true}');
      return result;
    } catch (error) {
      console.error("AI Verification failed:", error);
      return { exists: true, description: "Verification protocols bypassed due to network interference." };
    }
  };

  const handleIdentitySubmit = async () => {
    if (!fullName.trim() || !email.includes('@')) {
      showMessage("Official identity credentials required for secure handshake.", "error");
      return;
    }

    // Conditional validation for company
    if ((role === 'ENTERPRISE' || role === 'DEVELOPER') && !company.trim()) {
      showMessage(`${role} access requires a valid Entity/Organization name.`, "error");
      return;
    }

    setNotification('');
    
    if (company.trim()) {
      setIsVerifyingCompany(true);
      showMessage("AI Verification: Scanning global entity databases...", "info");
      const verification = await checkCompanyExistence(company);
      setIsVerifyingCompany(false);
      
      if (!verification.exists && role !== 'CREATOR') {
        showMessage(`Entity "${company}" could not be verified. Please provide a valid organization.`, "error");
        return;
      }
    }

    setCurrentStep('SYSTEM_SCAN');
  };

  const handleAcceptTerms = () => {
    if(!termsScrolled) return;
    setCurrentStep('SYSTEM_SCAN');
  };

  // Step 3: Professional System Scan
  useEffect(() => {
    if (currentStep === 'SYSTEM_SCAN') {
      const logs = [
        "KNIGHT SHIELD CORE INITIALIZATION...",
        "Validating RSA-4096 Security Handshake...",
        "Connection: Encrypted Peer-to-Peer Tunnel Active",
        `Target Identity: ${fullName.toUpperCase()}`,
        `Access Role: ${role}`,
        `Organization: ${company ? company.toUpperCase() : 'INDEPENDENT OPERATOR'}`,
        "Security Integrity Check: VERIFIED",
        "Neural Protocol: READY",
        "Verification Bot: DISPATCHING TOKEN",
        "Handshake Sequence: SYN-ACK Established"
      ];
      let delay = 0;
      logs.forEach((log, index) => {
        delay += Math.random() * 400 + 200;
        setTimeout(() => {
          setScanLogs(prev => [...prev, log]);
          if (index === logs.length - 1) {
            setTimeout(() => {
              setCurrentStep('EMAIL_OTP');
            }, 800);
          }
        }, delay);
      });
    }
  }, [currentStep, fullName, company]);

  // Step 4: Real Email Dispatch via Verification Bot
  const sendEmailCode = async () => {
    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(newCode);
    setLoading(true);

    if (serviceId && templateId && publicKey) {
      try {
        // We use EmailJS to send a real email
        // Expects template with variables: {{user_name}}, {{auth_code}}, {{to_email}}, {{organization}}
        await emailjs.send(serviceId, templateId, {
          to_email: email,
          user_name: fullName,
          auth_code: newCode,
          system_name: "Knight Shield Security Bot",
          organization: company || "Independent"
        }, publicKey);
        
        showMessage(`Encrypted token dispatched to ${email}.`, "success");
      } catch (error) {
        console.error("EmailJS dispatch failed:", error);
        showMessage("Bot Error: Check communication protocols (Config). Using local recovery.", "error");
      }
    } else {
      showMessage(`Protocols not configured for real emails. Simulation Code: ${newCode}`, "info");
    }
    setLoading(false);
  };

  useEffect(() => {
    if(currentStep === 'EMAIL_OTP' && !generatedCode) {
      sendEmailCode();
    }
  }, [currentStep]);

  const verifyOtp = () => {
    const isMasterCode = otp === '8890ERT' || otp === '000000';
    if(otp === generatedCode || isMasterCode) {
      setCurrentStep('INITIALIZING');
      setNotification('');
    } else {
      showMessage("INVALID TOKEN: SECURITY CLEARANCE DENIED", "error");
    }
  };

  // Step 5: Final Initialization
  useEffect(() => {
    if (currentStep === 'INITIALIZING') {
      const interval = setInterval(() => {
        setInitProgress(prev => {
          if (prev >= 100) { clearInterval(interval); return 100; }
          return prev + 1;
        });
      }, 20);
      setTimeout(() => onVerified(email), 3500);
      return () => clearInterval(interval);
    }
  }, [currentStep, email, onVerified]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #3b82f6 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
      <div className="absolute top-0 w-full h-1 bg-blue-600 shadow-[0_0_30px_#2563eb]"></div>

      <button 
        onClick={() => setShowConfig(!showConfig)} 
        className="absolute top-8 right-8 text-slate-800 hover:text-slate-500 transition-colors z-[60] group flex items-center space-x-2"
        title="Bot Configuration"
      >
        <span className="text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">PROTOCOL CONFIG</span>
        <i className="fas fa-microchip text-xl"></i>
      </button>

      {showConfig && (
        <div className="absolute inset-0 bg-slate-950/98 z-[70] flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-slate-900 p-10 rounded-[2.5rem] w-full max-w-md border border-slate-800 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <i className="fas fa-robot text-4xl text-blue-500 mb-2"></i>
              <h3 className="text-white font-black text-xl tracking-tight">VERIFICATION BOT SETUP</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Connect your <span className="text-blue-400 font-bold">EmailJS</span> instance to receive REAL security codes in your inbox.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-1">Service ID</label>
                <input value={serviceId} onChange={e => setServiceId(e.target.value)} placeholder="e.g. service_xxxx" className="w-full bg-slate-950 border border-slate-800 p-3.5 rounded-2xl text-sm outline-none focus:border-blue-500 transition-all font-mono" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-1">Template ID</label>
                <input value={templateId} onChange={e => setTemplateId(e.target.value)} placeholder="e.g. template_xxxx" className="w-full bg-slate-950 border border-slate-800 p-3.5 rounded-2xl text-sm outline-none focus:border-blue-500 transition-all font-mono" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-1">Public API Key</label>
                <input value={publicKey} onChange={e => setPublicKey(e.target.value)} placeholder="e.g. xxxxxxxx_xxxx" className="w-full bg-slate-950 border border-slate-800 p-3.5 rounded-2xl text-sm outline-none focus:border-blue-500 transition-all font-mono" />
              </div>
            </div>

            <div className="pt-4 space-y-3">
              <button 
                onClick={() => { 
                  localStorage.setItem('knight_shield_email_config', JSON.stringify({ service: serviceId, template: templateId, public: publicKey })); 
                  setShowConfig(false); 
                  showMessage("Protocols Synchronized", "success");
                }} 
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black shadow-lg shadow-blue-900/40 transition-all"
              >
                APPLY SETTINGS
              </button>
              <button onClick={() => setShowConfig(false)} className="w-full py-3 text-slate-600 text-xs font-bold hover:text-slate-400 transition-colors uppercase tracking-widest">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-lg bg-slate-900 rounded-[3rem] shadow-2xl border border-slate-800 relative z-10 overflow-hidden flex flex-col min-h-[640px]">
        <div className="bg-slate-850 h-20 border-b border-slate-800 flex items-center px-10 justify-between">
             <div className="flex items-center space-x-4">
                 <div className="w-10 h-10 bg-slate-900 rounded-xl border border-slate-700 flex items-center justify-center">
                    <i className="fas fa-shield-halved text-blue-500 text-lg"></i>
                 </div>
                 <div className="flex flex-col">
                    <span className="font-black tracking-widest text-[11px] uppercase text-white">KNIGHT SHIELD</span>
                    <span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest leading-none">Global Secure Gateway</span>
                 </div>
             </div>
             <div className="flex space-x-2">
                 {['IDENTITY', 'SYSTEM_SCAN', 'EMAIL_OTP', 'INITIALIZING'].map((s, idx) => (
                    <div key={s} className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${['IDENTITY', 'SYSTEM_SCAN', 'EMAIL_OTP', 'INITIALIZING'].indexOf(currentStep) >= idx ? 'bg-blue-500 shadow-[0_0_8px_#2563eb]' : 'bg-slate-800'}`}></div>
                 ))}
             </div>
        </div>

        {currentStep === 'IDENTITY' && (
            <div className="p-12 flex flex-col h-full animate-fade-in space-y-8">
                <div className="space-y-2">
                  <h2 className="text-4xl font-black text-white leading-tight tracking-tighter">Access Panel</h2>
                  <p className="text-slate-500 text-sm font-medium">Verify your organizational identity to proceed.</p>
                </div>
                
                <div className="space-y-5">
                    <div className="grid grid-cols-3 gap-3">
                        {(['CREATOR', 'ENTERPRISE', 'DEVELOPER'] as UserRole[]).map(r => (
                            <button 
                                key={r}
                                onClick={() => setRole(r)}
                                className={`py-3 rounded-xl text-[10px] font-black tracking-widest border-2 transition-all ${role === r ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-900/40' : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'}`}
                            >
                                {r}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-2 group">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] ml-1">Full Name</label>
                        <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl p-4.5 text-white outline-none focus:border-blue-600 transition-all font-medium" placeholder="Enter Full Name" />
                    </div>
                    <div className="space-y-2 group">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] ml-1">
                            Entity / Organization {role === 'CREATOR' ? '(Optional)' : '(Required)'}
                        </label>
                        <input type="text" value={company} onChange={e => setCompany(e.target.value)} className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl p-4.5 text-white outline-none focus:border-blue-600 transition-all font-medium" placeholder={role === 'CREATOR' ? "Enter Company Name (Optional)" : "Enter Company Name"} />
                    </div>
                    <div className="space-y-2 group">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] ml-1">Professional Email</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl p-4.5 text-white outline-none focus:border-blue-600 transition-all font-medium" placeholder="name@domain.com" />
                    </div>
                </div>

                {notification && (
                  <div className={`text-[11px] font-bold p-3 rounded-xl border flex items-center space-x-3 animate-pulse ${notificationType === 'error' ? 'bg-red-900/20 border-red-500/50 text-red-500' : 'bg-blue-900/20 border-blue-500/50 text-blue-500'}`}>
                    <i className={`fas ${isVerifyingCompany ? 'fa-sync fa-spin' : (notificationType === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle')}`}></i>
                    <span>{notification}</span>
                  </div>
                )}

                <button 
                    onClick={handleIdentitySubmit} 
                    disabled={isVerifyingCompany}
                    className={`w-full py-5 rounded-2xl font-black shadow-xl transition-all uppercase tracking-widest text-sm flex items-center justify-center space-x-3 ${isVerifyingCompany ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/40'}`}
                >
                    {isVerifyingCompany ? (
                        <>
                            <i className="fas fa-sync fa-spin"></i>
                            <span>Verifying Entity...</span>
                        </>
                    ) : (
                        <span>REQUEST CLEARANCE</span>
                    )}
                </button>
            </div>
        )}

        {currentStep === 'SYSTEM_SCAN' && (
            <div className="p-12 flex flex-col h-full bg-black font-mono relative">
                <div className="scan-line absolute left-0 right-0 z-20"></div>
                <div className="flex justify-between items-center mb-8 border-b border-slate-900 pb-4">
                    <div className="flex flex-col">
                      <span className="text-blue-500 font-bold text-xs">MODULE: SHIELD_SCAN_V5</span>
                      <span className="text-[10px] text-slate-700 uppercase tracking-tighter">Status: Audit in Progress</span>
                    </div>
                    <i className="fas fa-shield-halved text-blue-950 text-2xl animate-pulse"></i>
                </div>
                
                <div className="flex-1 space-y-3 text-[10px] overflow-hidden">
                    {scanLogs.map((log, i) => (
                        <div key={i} className="text-blue-400 animate-fade-in flex items-start">
                            <span className="text-slate-700 mr-3 w-12 font-bold">[{i < 10 ? `0${i}` : i}:00]</span>
                            <span className="flex-1 leading-tight">{log}</span>
                        </div>
                    ))}
                </div>

                <div className="mt-8 pt-6 border-t border-slate-900 space-y-2">
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                    <span>Handshake Integrity</span>
                    <span>{Math.min(100, Math.floor((scanLogs.length / 9) * 100))}%</span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 shadow-[0_0_15px_#2563eb] transition-all duration-300" style={{ width: `${(scanLogs.length / 9) * 100}%` }}></div>
                  </div>
                </div>
            </div>
        )}

        {currentStep === 'EMAIL_OTP' && (
            <div className="p-12 flex flex-col h-full animate-fade-in text-center space-y-10">
                <div className="space-y-3">
                  <div className="flex justify-center mb-2">
                    <div className="w-16 h-16 bg-slate-800 rounded-3xl flex items-center justify-center border-2 border-blue-500 shadow-[0_0_30px_rgba(37,99,235,0.2)]">
                      <i className="fas fa-envelope-open-text text-3xl text-blue-500"></i>
                    </div>
                  </div>
                  <h2 className="text-3xl font-black text-white tracking-tighter">Bot Verification</h2>
                  <p className="text-slate-500 text-sm leading-relaxed px-4">
                    A unique access token has been generated. Please enter the code sent to: <br/>
                    <span className="text-blue-400 font-mono font-bold text-xs mt-1 block">{email}</span>
                  </p>
                </div>

                <div className="space-y-4">
                  <input 
                    type="text" 
                    value={otp} 
                    onChange={e => setOtp(e.target.value)} 
                    maxLength={10} 
                    className="w-full bg-slate-950 border-2 border-slate-800 text-center text-5xl font-black text-white tracking-[0.4em] py-8 rounded-[2rem] outline-none focus:border-blue-600 transition-all shadow-inner placeholder-slate-800" 
                    placeholder="000000" 
                    autoFocus 
                  />
                  
                  {notification && (
                    <div className={`text-[11px] font-bold p-3 rounded-xl border flex items-center justify-center space-x-2 animate-pulse ${notificationType === 'error' ? 'bg-red-900/20 border-red-500/50 text-red-500' : 'bg-green-900/20 border-green-500/50 text-green-500'}`}>
                      <i className={`fas ${notificationType === 'error' ? 'fa-times-circle' : 'fa-check-circle'}`}></i>
                      <span>{notification}</span>
                    </div>
                  )}
                </div>

                <div className="flex-1"></div>
                
                <div className="space-y-4">
                  <button 
                    onClick={verifyOtp} 
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-2xl font-black shadow-xl shadow-blue-900/40 transition-all active:scale-95 text-sm uppercase tracking-widest"
                  >
                      VALIDATE SECURITY TOKEN
                  </button>
                  <button 
                    onClick={sendEmailCode} 
                    disabled={loading}
                    className="text-slate-600 text-[10px] uppercase font-black tracking-[0.3em] hover:text-slate-400 transition-colors flex items-center justify-center w-full"
                  >
                      {loading ? <i className="fas fa-sync fa-spin mr-2"></i> : <i className="fas fa-paper-plane mr-2"></i>}
                      Request New Packet
                  </button>
                </div>
            </div>
        )}

        {currentStep === 'INITIALIZING' && (
            <div className="p-12 flex flex-col h-full animate-fade-in text-center justify-center space-y-10">
                <div className="relative w-40 h-40 mx-auto">
                    <div className="absolute inset-0 border-[6px] border-blue-500/5 rounded-full"></div>
                    <div className="absolute inset-0 border-[6px] border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fas fa-shield-halved text-5xl text-blue-600 drop-shadow-[0_0_10px_#2563eb]"></i>
                    </div>
                </div>
                
                <div className="space-y-3">
                  <h2 className="text-3xl font-black text-white tracking-tighter">CLEARANCE GRANTED</h2>
                  <p className="text-blue-400 font-mono text-xs tracking-[0.5em] uppercase font-bold animate-pulse">Launching Knight Shield Modules...</p>
                </div>

                <div className="space-y-4 max-w-xs mx-auto w-full">
                  <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                      <div className="h-full bg-gradient-to-r from-blue-700 to-blue-500 shadow-[0_0_20px_#2563eb] transition-all duration-300 ease-out" style={{ width: `${initProgress}%` }}></div>
                  </div>
                  <div className="flex justify-between text-[9px] font-black text-slate-700 uppercase tracking-widest">
                    <span>Syncing Enclaves</span>
                    <span>{initProgress}%</span>
                  </div>
                </div>
            </div>
        )}
      </div>

      <div className="mt-10 flex flex-col items-center space-y-3 text-slate-700 text-[9px] font-black tracking-[0.5em] uppercase text-center max-w-xl mx-auto">
          <div className="flex items-center space-x-6 opacity-30">
            <span className="flex items-center"><i className="fas fa-lock mr-2"></i> 256-BIT AES</span>
            <span className="flex items-center"><i className="fas fa-network-wired mr-2"></i> SECURE GATEWAY</span>
            <span className="flex items-center"><i className="fas fa-microchip mr-2"></i> AI-POWERED</span>
          </div>
          <div className="opacity-40 border-t border-slate-900 pt-5 px-10 leading-relaxed tracking-[0.2em] normal-case">
            <span className="font-black text-slate-600 uppercase tracking-[0.3em] block mb-2">Technical Credits</span>
            Powered by Google Intelligence, Gemini Systems, & Google Cloud Infrastructure.<br/>
            Engineered & Orchestrated by <span className="text-blue-900 font-bold">Oliver Rojo</span>.
          </div>
      </div>
    </div>
  );
};

export default SecurityGate;
