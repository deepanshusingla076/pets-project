import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { createBooking, updateBookingStatus } from '../lib/api';
import DashboardLayout from '../components/DashboardLayout';

const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / Debit Card', icon: 'credit_card' },
  { id: 'upi', label: 'UPI', icon: 'account_balance_wallet' },
  { id: 'netbanking', label: 'Net Banking', icon: 'account_balance' },
];

const CARD_TYPES = [
  { id: 'visa', label: 'Visa', color: '#1434CB' },
  { id: 'mastercard', label: 'Mastercard', color: '#EB001B' },
  { id: 'rupay', label: 'RuPay', color: '#097C39' },
];

const UPI_APPS = [
  { id: 'gpay', label: 'Google Pay', emoji: '🟢' },
  { id: 'phonepe', label: 'PhonePe', emoji: '🟣' },
  { id: 'paytm', label: 'Paytm', emoji: '🔵' },
  { id: 'other', label: 'Other UPI', emoji: '💳' },
];

export default function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const bookingData = location.state?.bookingData;

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNum, setCardNum] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [cardFlipped, setCardFlipped] = useState(false);

  useEffect(() => {
    if (!bookingData) {
      navigate('/book');
    }
  }, [bookingData, navigate]);

  // Format card number with spaces
  const formatCardNum = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  // Format expiry
  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 2) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
  };

  const subtotal = bookingData?.price || 0;
  const total = subtotal;

  const handlePay = async () => {
    setError('');
    // Basic validation
    if (paymentMethod === 'card') {
      if (cardNum.replace(/\s/g, '').length < 16) return setError('Enter a valid 16-digit card number.');
      if (!cardName.trim()) return setError('Enter cardholder name.');
      if (expiry.length < 5) return setError('Enter a valid expiry date.');
      if (cvv.length < 3) return setError('Enter a valid CVV.');
    } else if (paymentMethod === 'upi') {
      if (!upiId.includes('@')) return setError('Enter a valid UPI ID (e.g., name@upi).');
    }

    setProcessing(true);
    try {
      // Simulate professional payment processing time
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (bookingData.existingBookingId) {
        // Update the existing pending booking
        await updateBookingStatus(bookingData.existingBookingId, 'CONFIRMED');
      } else {
        // Create the actual new booking
        const payload = {
          petId: bookingData.petId,
          serviceName: bookingData.serviceName,
          date: bookingData.date,
          timeSlot: bookingData.timeSlot,
          price: bookingData.price,
          durationMinutes: bookingData.durationMinutes,
          providerRole: bookingData.providerRole || (bookingData.isOpenRequest ? 'caretaker' : 'vet'),
        };
        if (bookingData.providerId) payload.providerId = bookingData.providerId;
        await createBooking(payload);
      }
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (success) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="max-w-md w-full text-center">
            <div className="relative mx-auto w-28 h-28 mb-8">
              <div className="w-28 h-28 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-200 animate-bounce-once">
                <span className="material-symbols-outlined text-[56px] text-white" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              </div>
              <div className="absolute -top-2 -right-2 w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-lg">🎉</span>
              </div>
            </div>
            <h1 className="text-4xl font-extrabold text-slate-800 font-headline mb-2">Payment Successful!</h1>
            <p className="text-slate-500 text-lg mb-2">
              {bookingData?.isOpenRequest
                ? 'Your request was sent! A caretaker will review and accept it soon.'
                : 'Your booking is confirmed.'}
            </p>
            <div className="my-6 bg-emerald-50 border border-emerald-100 rounded-2xl p-5 text-left space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Service</span>
                <span className="font-bold text-slate-800">{bookingData?.serviceName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Amount Paid</span>
                <span className="font-black text-emerald-600 text-lg">₹{total}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Payment Method</span>
                <span className="font-bold text-slate-800 capitalize">{paymentMethod === 'card' ? 'Card' : paymentMethod === 'upi' ? 'UPI' : 'Net Banking'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Transaction ID</span>
                <span className="font-mono text-xs text-slate-600">TXN{Date.now().toString().slice(-8)}</span>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Link to="/pet-owner" className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-[15px] hover:bg-primary-dim transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-[20px]">dashboard</span>
                Go to Dashboard
              </Link>
              <Link to="/book" className="w-full py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-[15px] hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-[20px]">add_circle</span>
                Book Another Service
              </Link>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!bookingData) return null;

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-primary/5 px-4 py-8 md:py-12">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-700 font-semibold mb-4 group transition-colors">
              <span className="material-symbols-outlined group-hover:-translate-x-1 transition-transform">arrow_back</span>
              Back to Booking
            </button>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 font-headline">
              Secure <span className="text-primary">Payment</span>
            </h1>
            <p className="text-slate-500 mt-1 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-emerald-500">lock</span>
              256-bit SSL encrypted · Safe & Secure
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* LEFT: Payment Form */}
            <div className="lg:col-span-3 space-y-5">
              {/* Method Selector */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <h2 className="font-bold text-slate-700 mb-4 text-[15px]">Payment Method</h2>
                <div className="grid grid-cols-3 gap-3">
                  {PAYMENT_METHODS.map(m => (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                        paymentMethod === m.id
                          ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                          : 'border-slate-100 hover:border-slate-200 bg-white'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-[28px] ${paymentMethod === m.id ? 'text-primary' : 'text-slate-400'}`} style={{ fontVariationSettings: "'FILL' 1" }}>{m.icon}</span>
                      <span className={`text-[11px] font-bold text-center leading-tight ${paymentMethod === m.id ? 'text-primary' : 'text-slate-500'}`}>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Card Form */}
              {paymentMethod === 'card' && (
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-5">
                  {/* Visual Card Preview */}
                  <div
                    className={`relative h-44 rounded-2xl overflow-hidden cursor-pointer transition-transform duration-700 ${cardFlipped ? 'scale-x-[-1]' : ''}`}
                    style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}
                    onClick={() => setCardFlipped(!cardFlipped)}
                  >
                    <div className="absolute inset-0 p-6 flex flex-col justify-between" style={cardFlipped ? { transform: 'scale(-1,1)' } : {}}>
                      {!cardFlipped ? (
                        <>
                          <div className="flex justify-between items-start">
                            <div className="w-10 h-8 rounded bg-yellow-400/80 flex items-center justify-center">
                              <div className="grid grid-cols-2 gap-0.5">
                                {[...Array(4)].map((_, i) => (
                                  <div key={i} className="w-1.5 h-1.5 rounded-sm bg-yellow-600/60" />
                                ))}
                              </div>
                            </div>
                            <span className="text-white/60 text-sm font-bold">VISA</span>
                          </div>
                          <div>
                            <p className="text-white font-mono text-lg tracking-widest mb-2">
                              {cardNum || '•••• •••• •••• ••••'}
                            </p>
                            <div className="flex justify-between">
                              <div>
                                <p className="text-white/50 text-[9px] uppercase tracking-wider">Card Holder</p>
                                <p className="text-white font-bold text-sm">{cardName || 'YOUR NAME'}</p>
                              </div>
                              <div>
                                <p className="text-white/50 text-[9px] uppercase tracking-wider">Expires</p>
                                <p className="text-white font-bold text-sm">{expiry || 'MM/YY'}</p>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-full h-10 bg-slate-700 rounded mt-4" />
                          <div className="flex justify-end items-center mt-4">
                            <div className="bg-white rounded px-4 py-2">
                              <p className="text-slate-800 font-mono font-bold text-lg tracking-widest">{cvv || '•••'}</p>
                            </div>
                          </div>
                          <p className="text-white/40 text-[10px] text-right">CVV</p>
                        </>
                      )}
                    </div>
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/10 rounded-full translate-y-1/2 -translate-x-1/4 blur-xl" />
                  </div>
                  <p className="text-center text-xs text-slate-400">Click the card to flip and view CVV</p>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Card Number</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="1234 5678 9012 3456"
                        value={cardNum}
                        onChange={e => setCardNum(formatCardNum(e.target.value))}
                        className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-mono text-slate-800 font-bold text-[15px] bg-slate-50 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Cardholder Name</label>
                      <input
                        type="text"
                        placeholder="Full Name on Card"
                        value={cardName}
                        onChange={e => setCardName(e.target.value.toUpperCase())}
                        className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-slate-800 font-bold text-[15px] bg-slate-50 transition-all"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Expiry Date</label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          value={expiry}
                          onChange={e => setExpiry(formatExpiry(e.target.value))}
                          className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-mono text-slate-800 font-bold text-[15px] bg-slate-50 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">CVV</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="•••"
                          maxLength={4}
                          value={cvv}
                          onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          onFocus={() => setCardFlipped(true)}
                          onBlur={() => setCardFlipped(false)}
                          className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-mono text-slate-800 font-bold text-[15px] bg-slate-50 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    {CARD_TYPES.map(ct => (
                      <div key={ct.id} className="px-3 py-1.5 rounded-lg border border-slate-100 text-xs font-bold" style={{ color: ct.color }}>{ct.label}</div>
                    ))}
                  </div>
                </div>
              )}

              {/* UPI Form */}
              {paymentMethod === 'upi' && (
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-5">
                  <h3 className="font-bold text-slate-700">Choose UPI App</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {UPI_APPS.map(app => (
                      <button
                        key={app.id}
                        onClick={() => setSelectedUpiApp(app.id)}
                        className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                          selectedUpiApp === app.id ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <span className="text-2xl">{app.emoji}</span>
                        <span className={`text-[11px] font-bold ${selectedUpiApp === app.id ? 'text-primary' : 'text-slate-500'}`}>{app.label}</span>
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">UPI ID</label>
                    <input
                      type="text"
                      placeholder="yourname@upi"
                      value={upiId}
                      onChange={e => setUpiId(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-slate-800 font-bold text-[15px] bg-slate-50 transition-all"
                    />
                    <p className="text-xs text-slate-400 mt-1.5">Enter your UPI ID linked to your bank account</p>
                  </div>
                </div>
              )}

              {/* Net Banking */}
              {paymentMethod === 'netbanking' && (
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
                  <h3 className="font-bold text-slate-700 mb-4">Select Your Bank</h3>
                  {['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Bank', 'Other Banks'].map(bank => (
                    <button key={bank} className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border-2 border-slate-100 hover:border-primary/30 hover:bg-primary/5 transition-all text-left">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                          <span className="material-symbols-outlined text-[16px] text-primary">account_balance</span>
                        </div>
                        <span className="font-bold text-slate-700 text-[14px]">{bank}</span>
                      </div>
                      <span className="material-symbols-outlined text-slate-300 text-[20px]">chevron_right</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="px-5 py-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3">
                  <span className="material-symbols-outlined text-red-500 text-[20px]">error</span>
                  <p className="text-red-600 font-semibold text-sm">{error}</p>
                </div>
              )}

              {/* Pay Button */}
              <button
                onClick={handlePay}
                disabled={processing}
                className="w-full py-5 bg-gradient-to-r from-primary to-primary-dim text-white rounded-2xl font-extrabold text-[16px] shadow-2xl shadow-primary/30 hover:shadow-primary/40 hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-60 flex items-center justify-center gap-3"
              >
                {processing ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>lock</span>
                    Pay ₹{total} Securely
                  </>
                )}
              </button>

              <p className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-emerald-500">verified_user</span>
                Your payment info is encrypted and secure. We never store card details.
              </p>
            </div>

            {/* RIGHT: Order Summary */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 sticky top-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>receipt_long</span>
                  </div>
                  <h2 className="font-extrabold text-slate-800 text-lg">Order Summary</h2>
                </div>

                {/* Service Card */}
                <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 mb-5">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-primary text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-800 text-[14px]">{bookingData?.serviceName}</h4>
                      {bookingData?.isOpenRequest ? (
                        <p className="text-[12px] text-primary font-medium">Caretaker will be assigned after acceptance</p>
                      ) : bookingData?.providerName ? (
                        <p className="text-[12px] text-slate-500">with {bookingData.providerName}</p>
                      ) : null}
                      {bookingData?.petName && (
                        <p className="text-[12px] text-slate-500">for {bookingData.petName}</p>
                      )}
                      <div className="flex gap-2 mt-1.5 flex-wrap">
                        {bookingData?.date && (
                          <span className="text-[10px] font-bold bg-white border border-slate-100 rounded-full px-2 py-0.5 text-slate-600">
                            {new Date(bookingData.date).toDateString()}
                          </span>
                        )}
                        {bookingData?.timeSlot && (
                          <span className="text-[10px] font-bold bg-white border border-slate-100 rounded-full px-2 py-0.5 text-slate-600">
                            {bookingData.timeSlot}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[14px]">
                    <span className="text-slate-500">Service Fee</span>
                    <span className="font-semibold text-slate-700">₹{subtotal}</span>
                  </div>
                  <div className="h-px bg-slate-100 my-2" />
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-slate-800">Total</span>
                    <span className="text-2xl font-black text-primary">₹{total}</span>
                  </div>
                </div>

                {/* Trust Badges */}
                <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 gap-3">
                  {[
                    { icon: 'verified_user', label: 'Secure Payment', sub: '256-bit SSL' },
                    { icon: 'replay', label: 'Easy Refund', sub: 'Within 7 days' },
                    { icon: 'support_agent', label: '24/7 Support', sub: 'Always available' },
                    { icon: 'workspace_premium', label: 'Trusted', sub: '10k+ bookings' },
                  ].map(badge => (
                    <div key={badge.label} className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-primary">{badge.icon}</span>
                      <div>
                        <p className="text-[11px] font-bold text-slate-700">{badge.label}</p>
                        <p className="text-[10px] text-slate-400">{badge.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
