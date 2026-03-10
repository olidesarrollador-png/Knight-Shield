import React, { useState, useEffect } from 'react';
import { PlanId } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: PlanId;
  onSelectPlan: (plan: PlanId) => void;
}

interface PlanDetails {
  id: PlanId;
  name: string;
  price: string;
  description: string;
  features: string[];
  color: string;
  textColor: string;
  buttonColor: string;
  recommended?: boolean;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose, currentPlan, onSelectPlan }) => {
  const { t } = useLanguage();
  const [pendingPlan, setPendingPlan] = useState<PlanId | null>(null);

  const PLANS: PlanDetails[] = [
    {
      id: 'GO',
      name: t('plan_go'),
      price: 'Free',
      description: t('plan_go_desc'),
      features: ['Standard Chat Access', 'Basic Gemini 2.5 Flash', 'Community Support', 'Standard Speed'],
      color: 'bg-gray-50 border-gray-200',
      textColor: 'text-gray-900',
      buttonColor: 'bg-gray-800 hover:bg-gray-900'
    },
    {
      id: 'STUDENT',
      name: t('plan_student'),
      price: '$4.99/mo',
      description: t('plan_student_desc'),
      features: ['Access to Gemini 3.0 Pro', 'Study Assistant Tools', 'No Ads', 'Valid .edu email required'],
      color: 'bg-teal-50 border-teal-300',
      textColor: 'text-teal-900',
      buttonColor: 'bg-teal-600 hover:bg-teal-700'
    },
    {
      id: 'GOLDEN',
      name: t('plan_golden'),
      price: '$19.99/mo',
      description: t('plan_golden_desc'),
      features: ['Access to Gemini 3.0 Pro', 'Search Grounding', 'Priority Response Time', 'No Ads', 'Email Support'],
      color: 'bg-yellow-50 border-yellow-300',
      textColor: 'text-yellow-900',
      buttonColor: 'bg-yellow-600 hover:bg-yellow-700',
      recommended: true
    },
    {
      id: 'FAMILY',
      name: t('plan_family'),
      price: '$24.99/mo',
      description: t('plan_family_desc'),
      features: ['Up to 6 Accounts', 'Shared Storage', 'Parental Controls', 'No Ads for everyone'],
      color: 'bg-orange-50 border-orange-300',
      textColor: 'text-orange-900',
      buttonColor: 'bg-orange-600 hover:bg-orange-700'
    },
    {
      id: 'DEVELOPER',
      name: t('plan_developer'),
      price: '$29.99/mo',
      description: t('plan_developer_desc'),
      features: ['API Key Access', 'Code Generation Models', 'GitHub Integration', 'Hosting Credits ($20)'],
      color: 'bg-green-50 border-green-300',
      textColor: 'text-green-900',
      buttonColor: 'bg-green-600 hover:bg-green-700'
    },
    {
      id: 'CREATOR',
      name: t('plan_creator'),
      price: '$39.99/mo',
      description: t('plan_creator_desc'),
      features: ['Video Editor Access', 'Social Post Generator', 'Image Assets Library', '4K Export'],
      color: 'bg-pink-50 border-pink-300',
      textColor: 'text-pink-900',
      buttonColor: 'bg-pink-600 hover:bg-pink-700'
    },
    {
      id: 'BUSINESS',
      name: t('plan_business'),
      price: '$49.99/mo',
      description: t('plan_business_desc'),
      features: ['Data Extractor Tool', 'Unlimited Projects', 'Team Collaboration', 'Admin Dashboard', 'SSO'],
      color: 'bg-blue-50 border-blue-300',
      textColor: 'text-blue-900',
      buttonColor: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      id: 'CINEMATIC',
      name: t('plan_cinematic'),
      price: '$99.99/mo',
      description: t('plan_cinematic_desc'),
      features: ['Veo High Quality (4K)', 'Unlimited Video Generation', 'No Watermarks', 'Priority Rendering', 'Commercial License'],
      color: 'bg-purple-50 border-purple-300',
      textColor: 'text-purple-900',
      buttonColor: 'bg-purple-600 hover:bg-purple-700'
    },
    {
      id: 'AGENCY',
      name: t('plan_agency'),
      price: '$299.99/mo',
      description: t('plan_agency_desc'),
      features: ['Manage 10 Clients', 'White-label Dashboard', 'Priority Support', 'Hosting Reseller'],
      color: 'bg-indigo-50 border-indigo-300',
      textColor: 'text-indigo-900',
      buttonColor: 'bg-indigo-600 hover:bg-indigo-700'
    },
    {
      id: 'ULTIMATE',
      name: t('plan_ultimate'),
      price: '$499.99/mo',
      description: t('plan_ultimate_desc'),
      features: ['Everything included', 'Dedicated Manager', 'Fine-tuning Models', '24/7 Phone Support'],
      color: 'bg-gray-900 border-gray-800',
      textColor: 'text-white',
      buttonColor: 'bg-white text-gray-900 hover:bg-gray-100'
    },
     {
      id: 'GOD_MODE',
      name: t('plan_god'),
      price: '$999.99/mo',
      description: t('plan_god_desc'),
      features: ['Dedicated GPU Cluster', 'Zero Latency', 'Source Code Access', 'Private Cloud Instance'],
      color: 'bg-red-950 border-red-900',
      textColor: 'text-red-100',
      buttonColor: 'bg-red-600 hover:bg-red-500'
    }
  ];

  // Listen for payment success message from the popup
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'PAYMENT_SUCCESS' && event.data.planId) {
        confirmUpgrade(event.data.planId as PlanId);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const confirmUpgrade = (planId: PlanId) => {
    onSelectPlan(planId);
    setPendingPlan(null);
    onClose();
    // Use a small timeout to allow modal to close before alerting
    setTimeout(() => {
        alert("Success! Your plan has been upgraded. Ads removed.");
    }, 500);
  };

  const handlePlanClick = (plan: PlanDetails) => {
    if (plan.id === currentPlan) return;
    if (plan.price === 'Free') {
        confirmUpgrade(plan.id);
        return;
    }

    // Open Payment Tab
    const paymentWindow = window.open('', '_blank');
    if (paymentWindow) {
        setPendingPlan(plan.id);
        
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Secure Checkout - ${plan.name}</title>
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap" rel="stylesheet">
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
                <style>
                    body { font-family: 'Google Sans', sans-serif; background: #f8f9fa; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
                    .card { background: white; padding: 40px; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); width: 100%; max-width: 480px; }
                    .header { display: flex; align-items: center; margin-bottom: 24px; border-bottom: 1px solid #eee; padding-bottom: 20px; }
                    .plan-name { font-size: 18px; font-weight: 500; color: #202124; }
                    .amount { font-size: 24px; font-weight: bold; color: #1a73e8; margin-left: auto; }
                    .form-group { margin-bottom: 20px; }
                    .label { display: block; font-size: 12px; font-weight: 700; color: #5f6368; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
                    .input { width: 100%; padding: 12px; border: 1px solid #dadce0; border-radius: 8px; font-size: 16px; box-sizing: border-box; transition: border-color 0.2s; }
                    .input:focus { border-color: #1a73e8; outline: none; }
                    .row { display: flex; gap: 16px; }
                    .col { flex: 1; }
                    .btn { background: #1a73e8; color: white; border: none; padding: 14px; width: 100%; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; transition: background 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.1); }
                    .btn:hover { background: #1557b0; }
                    .secure-badge { display: flex; align-items: center; justify-content: center; margin-top: 16px; color: #5f6368; font-size: 12px; }
                    .icon { margin-right: 6px; }
                    
                    /* Payment Methods */
                    .payment-methods { display: flex; gap: 10px; margin-bottom: 20px; }
                    .method { flex: 1; border: 1px solid #dadce0; border-radius: 8px; padding: 10px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; }
                    .method:hover, .method.active { border-color: #1a73e8; background: #e8f0fe; color: #1a73e8; }
                    .method i { font-size: 20px; }
                </style>
            </head>
            <body>
                <div class="card">
                    <div class="header">
                        <span class="plan-name">${plan.name}</span>
                        <span class="amount">${plan.price}</span>
                    </div>

                    <div class="form-group">
                        <label class="label">Select Payment Method</label>
                        <div class="payment-methods">
                            <div class="method active" onclick="selectMethod(this)"><i class="fab fa-cc-visa"></i></div>
                            <div class="method" onclick="selectMethod(this)"><i class="fab fa-cc-mastercard"></i></div>
                            <div class="method" onclick="selectMethod(this)"><i class="fab fa-paypal"></i></div>
                            <div class="method" onclick="selectMethod(this)"><i class="fab fa-google-pay"></i></div>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="label">Your Email Address</label>
                        <input type="email" class="input" placeholder="you@example.com">
                    </div>

                    <div class="form-group">
                        <label class="label">Card Information</label>
                        <div style="position: relative;">
                            <input type="text" class="input" placeholder="0000 0000 0000 0000" maxlength="19">
                            <i class="fas fa-credit-card" style="position: absolute; right: 12px; top: 12px; font-size: 20px; color: #bdc1c6;"></i>
                        </div>
                    </div>
                    
                    <div class="row form-group">
                        <div class="col">
                            <label class="label">Expiration</label>
                            <input type="text" class="input" placeholder="MM / YY" maxlength="5">
                        </div>
                        <div class="col">
                            <label class="label">CVC</label>
                            <input type="text" class="input" placeholder="123" maxlength="3">
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="label">Cardholder Name</label>
                        <input type="text" class="input" placeholder="Full Name on Card">
                    </div>

                    <button class="btn" onclick="processPayment()">
                        Pay ${plan.price}
                    </button>
                    
                    <div class="secure-badge">
                        <i class="fas fa-lock icon"></i> 256-bit SSL Secure Payment
                    </div>
                </div>

                <script>
                    function selectMethod(el) {
                        document.querySelectorAll('.method').forEach(m => m.classList.remove('active'));
                        el.classList.add('active');
                    }

                    function processPayment() {
                        const btn = document.querySelector('.btn');
                        btn.innerText = 'Processing...';
                        btn.style.opacity = '0.7';
                        btn.style.cursor = 'wait';
                        
                        // Simulate API Call
                        setTimeout(() => {
                            btn.innerText = 'Payment Successful!';
                            btn.style.background = '#34a853';
                            
                            // Send message back to parent
                            if (window.opener) {
                                window.opener.postMessage({ type: 'PAYMENT_SUCCESS', planId: '${plan.id}' }, '*');
                                setTimeout(() => window.close(), 1000);
                            } else {
                                alert("Payment successful! Please return to the application tab.");
                            }
                        }, 2000);
                    }
                </script>
            </body>
            </html>
        `;
        paymentWindow.document.write(htmlContent);
    } else {
        alert("Please allow pop-ups to open the secure payment page.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[90rem] max-h-[90vh] overflow-hidden flex flex-col relative">
        
        {/* Payment Pending Overlay */}
        {pendingPlan && (
            <div className="absolute inset-0 z-50 bg-white/95 flex flex-col items-center justify-center p-8 text-center animate-fade-in">
                <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-6"></div>
                <h3 className="text-2xl font-google-sans text-gray-900 mb-2">Complete your payment</h3>
                <p className="text-gray-500 max-w-md mb-8">
                    We've opened a secure payment page in a new tab. Please fill in your card details to activate your plan.
                </p>
                <button 
                    onClick={() => confirmUpgrade(pendingPlan)}
                    className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-full text-sm font-medium transition-colors"
                >
                    I've already paid (Manual Confirm)
                </button>
                <button 
                    onClick={() => setPendingPlan(null)}
                    className="mt-4 text-sm text-red-500 hover:underline"
                >
                    Cancel Transaction
                </button>
            </div>
        )}

        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-2xl font-google-sans text-gray-900">{t('sub_title')}</h2>
            <p className="text-gray-500 text-sm">{t('sub_desc')}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-200 transition">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        {/* Plans Grid */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {PLANS.map((plan) => {
              const isCurrent = currentPlan === plan.id;
              return (
                <div 
                  key={plan.id} 
                  className={`relative rounded-xl border-2 p-5 flex flex-col transition-transform hover:scale-[1.02] duration-200 ${plan.color} ${isCurrent ? 'ring-2 ring-offset-2 ring-blue-500 shadow-lg' : 'shadow-sm'}`}
                >
                  {plan.recommended && (
                    <div className="absolute top-0 right-0 -mt-2 -mr-2">
                       <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider shadow-sm">
                         {t('sub_best_value')}
                       </span>
                    </div>
                  )}
                  
                  <div className="mb-4">
                    <h3 className={`text-lg font-bold font-google-sans ${plan.textColor}`}>{plan.name}</h3>
                    <div className={`text-2xl font-bold mt-2 ${plan.textColor}`}>{plan.price}</div>
                    <p className={`text-xs mt-1 opacity-80 ${plan.textColor}`}>{plan.description}</p>
                  </div>

                  <ul className="flex-1 space-y-2 mb-6">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className={`text-xs flex items-start ${plan.textColor}`}>
                        <i className="fas fa-check-circle mt-0.5 mr-2 opacity-70"></i>
                        <span className="opacity-90">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handlePlanClick(plan)}
                    disabled={isCurrent}
                    className={`w-full py-2 rounded-lg text-sm font-medium transition-colors shadow-sm ${
                        isCurrent 
                            ? 'bg-gray-400/20 cursor-default opacity-50' 
                            : `${plan.buttonColor} text-white`
                    }`}
                  >
                    {isCurrent ? t('sub_current') : t('sub_select')}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-4 bg-white border-t border-gray-200 text-center text-xs text-gray-500">
           {t('sub_secure')}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionModal;