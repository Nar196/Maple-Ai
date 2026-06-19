import React, { useState } from 'react';
import { 
  ArrowLeft, CreditCard, Shield, Sparkles, Check, 
  HelpCircle, Smartphone, Wallet, CheckCircle, Flame
} from 'lucide-react';
import { UserProfile } from '../types';

interface CheckoutPageProps {
  profile: UserProfile;
  onConfirmUpgrade: (paymentDetails: { cardNumber: string; cardHolder: string; expiryDate: string; method: string }) => Promise<void>;
  onCancel: () => void;
}

type PaymentMethod = 'card' | 'wallet' | 'mobile_money' | 'paypal';

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ profile, onConfirmUpgrade, onCancel }) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(profile.name || '');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [phone, setPhone] = useState('');
  const [carrier, setCarrier] = useState('MTN');
  const [paypalEmail, setPaypalEmail] = useState(profile.name?.toLowerCase().replace(/\s+/g, '') + '@email.com');
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Auto layout formats
  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length > 0 ? parts.join(' ') : v;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return `${v.slice(0, 2)}/${v.slice(2, 4)}`;
    }
    return v;
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (paymentMethod === 'card') {
      if (cardNumber.replace(/\s/g, '').length < 16) {
        setError('Please enter a valid 16-digit card number.');
        return;
      }
      if (expiry.length < 5) {
        setError('Please enter expiration in MM/YY format.');
        return;
      }
      if (cvc.length < 3) {
        setError('Please enter a valid CVV.');
        return;
      }
    } else if (paymentMethod === 'mobile_money') {
      if (phone.length < 8) {
        setError('Please enter a valid mobile network phone number.');
        return;
      }
    }

    setIsProcessing(true);
    // Simulate real gateway contact
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      let maskCard = '4111';
      if (paymentMethod === 'card') {
        maskCard = cardNumber.slice(-4);
      } else if (paymentMethod === 'mobile_money') {
        maskCard = `Mobile (${phone.slice(-4)})`;
      } else if (paymentMethod === 'paypal') {
        maskCard = 'PayPal';
      } else {
        maskCard = 'Digital Wallet';
      }

      await onConfirmUpgrade({
        cardNumber: maskCard,
        cardHolder: paymentMethod === 'card' ? cardHolder : profile.name,
        expiryDate: paymentMethod === 'card' ? expiry : 'N/A',
        method: paymentMethod
      });
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError('Payment gateway authorization failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto my-8 bg-white border border-slate-100 rounded-3xl p-8 text-center shadow-lg animate-in fade-in zoom-in-95 duration-500">
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600 mb-6">
          <CheckCircle size={32} className="animate-pulse" />
        </div>
        
        <span className="text-[10px] font-black tracking-widest bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full uppercase">
          Transaction Processed Successfully
        </span>

        <h2 className="text-2xl font-black text-slate-900 mt-4 tracking-tight">Welcome to Maple Pro!</h2>
        <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto leading-relaxed">
          Your payment of <strong className="text-slate-800">$19.99/mo</strong> has been accredited. All premium system portals (Resume Engine, AI Coach sandbox, and Live jobs) are now fully unlocked.
        </p>

        <div className="mt-6 border border-slate-100 bg-slate-50 p-4 rounded-2xl text-left space-y-2 text-xs font-medium">
          <div className="flex justify-between">
            <span className="text-slate-400">Merchant Account:</span>
            <span className="text-slate-700 font-extrabold">MAPLE LEARNING CORP</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Order Method:</span>
            <span className="text-slate-705 font-bold uppercase">{paymentMethod} Sandbox</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200/50">
            <span className="text-slate-900 font-bold">Total Charged:</span>
            <span className="text-indigo-600 font-black">$19.99 USD</span>
          </div>
        </div>

        <button
          onClick={onCancel}
          className="mt-8 w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-xl text-xs sm:text-sm cursor-pointer transition-all active:scale-95"
        >
          Return to My Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Back button */}
      <button 
        onClick={onCancel}
        className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 text-xs font-bold mb-6 transition-colors cursor-pointer group"
      >
        <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
        <span>Cancel Portfolio Upgrade</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Side: Detail list of benefits (Premium features they are paying for) */}
        <div className="lg:col-span-7 flex flex-col justify-between pr-0 lg:pr-4">
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 px-3 py-1 rounded-full border border-amber-300">
                <Sparkles size={11} className="animate-spin" style={{ animationDuration: '4s' }} /> MAPLE PRO SUITE
              </span>
              <h2 className="text-2xl sm:text-3.5xl font-black text-slate-950 tracking-tight leading-tight">
                Get full access to professional development integrations
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-semibold">
                By upgrading your account to the premium plan, you acquire complete, unthrottled access to our production suite designed to accelerate your career transformation.
              </p>
            </div>

            {/* List of features they are paying for */}
            <div className="space-y-4 pt-2">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Premium Features Breakdown</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm mb-3">
                    <Flame size={16} />
                  </div>
                  <h5 className="font-extrabold text-slate-900 text-xs sm:text-sm">Unlimited AI Mentorship</h5>
                  <p className="text-[11px] text-slate-500 mt-1 lines-clamp-3 leading-normal font-medium">
                    Unthrottled Gemini coaching. Get instant resumes alignment, role strategy, salary negotiation tips, and answers to custom code questions around the clock.
                  </p>
                </div>

                <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-sm mb-3">
                    🧪
                  </div>
                  <h5 className="font-extrabold text-slate-900 text-xs sm:text-sm">Mock Interview Rooms</h5>
                  <p className="text-[11px] text-slate-500 mt-1 lines-clamp-3 leading-normal font-medium">
                    Run interactive live assessments for programming, behavioral questions, or system design. Receives modular competency grade notes automatically.
                  </p>
                </div>

                <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-sm mb-3">
                    📄
                  </div>
                  <h5 className="font-extrabold text-slate-900 text-xs sm:text-sm">ATS-Compliant Resume Tailor</h5>
                  <p className="text-[11px] text-slate-500 mt-1 lines-clamp-3 leading-normal font-medium">
                    Automatically generate professional custom tailored CV drafts matching any job posting specs to bypass standard employer screeners with ease.
                  </p>
                </div>

                <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm mb-3">
                    💼
                  </div>
                  <h5 className="font-extrabold text-slate-900 text-xs sm:text-sm">Grounded Job Listing Feed</h5>
                  <p className="text-[11px] text-slate-500 mt-1 lines-clamp-3 leading-normal font-medium">
                    Live web scrapers connecting directly to Google Knowledge Graph. View real, active vacancy roles matching your tech stack with high accuracy.
                  </p>
                </div>

              </div>
            </div>
          </div>

          {/* Pricing Box Guarantee */}
          <div className="mt-8 p-5 bg-gradient-to-br from-indigo-50 to-indigo-100/40 rounded-2xl border border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[9px] font-black text-indigo-800 uppercase tracking-widest">MAPLE PRO GUARANTEE</span>
              <span className="text-3xl font-black text-slate-905 tracking-tight font-sans block mt-1">
                $19.99<span className="text-sm font-bold text-slate-400">/mo</span>
              </span>
              <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-none">Cancel online anytime. No activation delays.</p>
            </div>
            
            <div className="text-right text-xs text-slate-500 space-y-1">
              <div className="flex items-center gap-1.5 justify-end">
                <Check size={12} className="text-emerald-500 stroke-[3]" />
                <span className="font-bold text-slate-700">Sandbox Trial Mode Supported</span>
              </div>
              <div className="flex items-center gap-1.5 justify-end">
                <Check size={12} className="text-emerald-500 stroke-[3]" />
                <span className="font-bold text-slate-700">Immediate Cloud Sync</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Ultimate Stripe-Style Checkout Redirect Portal */}
        <div className="lg:col-span-5 bg-slate-900 text-white rounded-3xl shadow-xl border border-slate-800 p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-indigo-500/10 to-indigo-650/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="relative font-sans">
            <div className="flex items-center justify-between pb-5 border-b border-white/5 mb-5">
              <div>
                <h3 className="text-sm font-black text-white/95">Secure Checkout</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Powered by simulated billing gateway</p>
              </div>
              <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl px-2.5 py-1 text-[10px] text-emerald-400 font-bold font-mono">
                <Shield size={10} />
                <span>SSL Secured</span>
              </div>
            </div>

            {/* Selector: Payment Channel */}
            <div className="mb-6">
              <label className="block text-[9px] font-black uppercase tracking-wider text-slate-400 mb-2">Select Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'card', label: 'Credit Card', icon: CreditCard },
                  { id: 'mobile_money', label: 'Mobile Transfer', icon: Smartphone },
                  { id: 'paypal', label: 'PayPal', icon: Wallet },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = paymentMethod === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(item.id as PaymentMethod);
                        setError('');
                      }}
                      className={`py-2 px-1.5 rounded-xl border text-[10px] font-bold flex flex-col items-center gap-1.5 cursor-pointer transition-all
                        ${isSelected 
                          ? 'bg-white border-white text-slate-950 font-black scale-[1.03]' 
                          : 'border-white/10 text-slate-300 hover:border-white/20'}`}
                    >
                      <Icon size={14} className={isSelected ? 'text-indigo-600' : 'text-slate-400'} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handlePay} className="space-y-4">
              
              {/* Conditional Fields based on method */}
              {paymentMethod === 'card' && (
                <div className="space-y-4 animate-in fade-in duration-305">
                  
                  {/* Card holder */}
                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">Cardholder Name</label>
                    <input 
                      type="text" 
                      required 
                      value={cardHolder}
                      onChange={e => setCardHolder(e.target.value)}
                      placeholder="e.g. Kolle Clovis" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white/90 placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-white/20 transition-all font-semibold text-xs"
                    />
                  </div>

                  {/* Card number */}
                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">Card Number</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        required 
                        maxLength={19}
                        value={cardNumber}
                        onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4111 0000 0000 0000" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-3 pr-10 py-2.5 text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-white/20 transition-all font-mono text-xs tracking-widest font-bold"
                      />
                      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                        <CreditCard size={14} />
                      </div>
                    </div>
                  </div>

                  {/* Date and CVC */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">Expiration Code</label>
                      <input 
                        type="text" 
                        required 
                        maxLength={5}
                        value={expiry}
                        onChange={e => setExpiry(formatExpiry(e.target.value))}
                        placeholder="MM/YY" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-white/20 transition-all font-mono font-bold text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">CVV / CVC Code</label>
                      <input 
                        type="password" 
                        required 
                        maxLength={4}
                        value={cvc}
                        onChange={e => setCvc(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="•••" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-white/20 transition-all font-mono font-bold text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'mobile_money' && (
                <div className="space-y-4 animate-in fade-in duration-305">
                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">Mobile Money Provider</label>
                    <select
                      value={carrier}
                      onChange={e => setCarrier(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white/90 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-white/20 transition-all font-bold text-xs"
                    >
                      <option value="MTN" className="bg-slate-900 text-white">MTN Mobile Money / MoMo</option>
                      <option value="Orange" className="bg-slate-900 text-white">Orange Money</option>
                      <option value="Airtel" className="bg-slate-900 text-white">Airtel Money</option>
                      <option value="M-Pesa" className="bg-slate-900 text-white">M-Pesa Wallet</option>
                      <option value="Telebirr" className="bg-slate-900 text-white">Telebirr Portal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">Transfer Phone Number</label>
                    <input 
                      type="tel" 
                      required 
                      value={phone}
                      onChange={e => setPhone(e.target.value.replace(/[^0-9+]/g, ''))}
                      placeholder="+237 600-000-000 (Example)" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-white/20 transition-all font-mono font-bold text-xs"
                    />
                    <p className="text-[10px] text-slate-400 mt-1 lines-clamp-2 leading-tight">
                      A simulated USSD approval prompt will be sent to this number. Approval validates instant access.
                    </p>
                  </div>
                </div>
              )}

              {paymentMethod === 'paypal' && (
                <div className="space-y-4 animate-in fade-in duration-305">
                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">PayPal Account Email</label>
                    <input 
                      type="email" 
                      required 
                      value={paypalEmail}
                      onChange={e => setPaypalEmail(e.target.value)}
                      placeholder="user@paypal.com" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-white/20 transition-all font-mono font-bold text-xs"
                    />
                    <p className="text-[10px] text-slate-400 mt-1 lines-clamp-2 leading-tight">
                      Redirects to PayPal Sandbox popups in secondary threads. Click authorize on the popup simulator to commit.
                    </p>
                  </div>
                </div>
              )}

              {error && <p className="text-rose-400 text-[11px] font-semibold pt-1">{error}</p>}

              {/* Secure seal */}
              <div className="pt-2 flex items-center justify-center gap-1.5 text-slate-400 text-[10px] leading-none font-semibold">
                🔒 TLS 1.3 256-Bit Encrypted Link Active
              </div>

              {/* Pay validation button */}
              <button 
                type="submit" 
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-maple-500 to-amber-500 hover:from-maple-600 hover:to-amber-600 text-slate-950 font-black py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg active:scale-98 disabled:opacity-50 text-xs tracking-wide uppercase mt-4"
              >
                {isProcessing ? 'Processing SECURE SANDBOX LINK...' : `Pay $19.99 & Start Pro Now`}
              </button>

            </form>

            <p className="text-[9px] text-center text-slate-500 leading-normal mt-5">
              Maple AI uses a fully simulated Sandbox API environment. No real funds are transferred or processed, compliant with development framework directives.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
