import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { sendContactMessage } from "../lib/api";

export default function LandingPage() {
  const navigate = useNavigate();
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactStatus, setContactStatus] = useState('');
  const [notice, setNotice] = useState('');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    name: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    email: '',
  });
  const [paymentStatus, setPaymentStatus] = useState('idle');

  const plans = {
    BASIC: { label: 'Basic', price: 0, billing: '/mo' },
    PRO: { label: 'Pro Care', price: 29, billing: '/mo' },
    PREMIUM: { label: 'Premium Wellness', price: 59, billing: '/mo' },
  };

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openPaymentCheckout = (planKey) => {
    const plan = plans[planKey];
    if (!plan) return;
    const amount = billingCycle === 'monthly' ? plan.price : Math.round(plan.price * 10);
    const billing = billingCycle === 'monthly' ? '/mo' : '/yr';
    setSelectedPlan({ ...plan, amount, billing });
    setPaymentStatus('idle');
    setPaymentForm((prev) => ({ ...prev, email: contactForm.email || prev.email }));
    setShowPaymentModal(true);
  };

  const closePaymentCheckout = () => {
    if (paymentStatus === 'processing') return;
    setShowPaymentModal(false);
    setPaymentStatus('idle');
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    if (!selectedPlan) return;

    setPaymentStatus('processing');
    setTimeout(() => {
      setPaymentStatus('success');
      setNotice(`Payment successful for ${selectedPlan.label}. Redirecting to signup...`);
      setTimeout(() => {
        setShowPaymentModal(false);
        setPaymentStatus('idle');
        window.location.href = '/auth';
      }, 1200);
    }, 1300);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactStatus("Sending...");
    try {
      await sendContactMessage(contactForm);
      setContactStatus("Message sent!");
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setContactStatus(''), 3000);
    } catch (err) {
      setContactStatus("Failed to send.");
      setTimeout(() => setContactStatus(''), 3000);
    }
  };

  return (
    <div className="bg-background text-on-surface font-body selection:bg-primary-container selection:text-on-primary-container min-h-screen">
      {/* TopNavBar */}
      <nav className="sticky top-0 w-full z-50 bg-white/70 backdrop-blur-[20px] border-b border-surface-variant shadow-[0_30px_60px_rgba(0,107,100,0.05)]">
        <div className="flex justify-between items-center max-w-7xl mx-auto px-4 sm:px-6 md:px-8 h-20">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black text-on-surface font-headline">PetConnect</span>
          </div>
          <div className="hidden md:flex items-center gap-8 font-headline text-sm font-medium tracking-wide">
            <button className="text-[#4FD1C5] font-bold border-b-2 border-[#4FD1C5] pb-1 hover:text-[#4FD1C5] transition-all duration-300" onClick={() => scrollToSection('services')} type="button">Services</button>
            <button className="text-on-surface-variant hover:text-[#4FD1C5] transition-all duration-300" onClick={() => scrollToSection('features')} type="button">Features</button>
            <button className="text-on-surface-variant hover:text-[#4FD1C5] transition-all duration-300" onClick={() => scrollToSection('pricing')} type="button">Pricing</button>
            <button className="text-on-surface-variant hover:text-[#4FD1C5] transition-all duration-300" onClick={() => scrollToSection('contact')} type="button">Contact</button>
          </div>
          <Link to="/auth" className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-headline font-bold text-sm hover:opacity-90 active:scale-95 transition-all duration-200 shadow-lg shadow-primary/20">
            Welcome
          </Link>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="relative pt-14 sm:pt-20 pb-24 sm:pb-32 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="z-10">
              <h1 className="font-headline text-4xl sm:text-5xl md:text-7xl font-extrabold leading-[1.1] mb-6 text-on-surface">
                Smart Care for <span className="text-primary italic">Every Paw,</span> Wing, and Tail
              </h1>
              <p className="text-on-surface-variant text-lg md:text-xl mb-10 max-w-lg leading-relaxed">
                The Digital Sanctuary for your pet's entire lifecycle. From smart matching to vet consultations, manage everything in one premium platform.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/book" className="bg-primary text-on-primary px-8 py-4 rounded-full font-headline font-bold text-lg hover:opacity-95 transition-all shadow-xl shadow-primary/25">
                  Book a Service
                </Link>
                <button className="bg-surface-container-high text-on-surface px-8 py-4 rounded-full font-headline font-bold text-lg hover:bg-surface-container-highest transition-all" onClick={() => scrollToSection('features')} type="button">
                  Explore Features
                </button>
              </div>
            </div>
            
            <div className="relative flex justify-center lg:justify-end">
              {/* Main Illustration */}
              <div className="relative w-full max-w-[500px] aspect-square bg-gradient-to-tr from-primary-container/40 to-tertiary-container/30 rounded-[4rem] flex items-center justify-center">
                <img alt="Happy golden retriever" className="w-4/5 h-4/5 object-cover rounded-xl shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500" src="/image.png"/>
                {/* Previous hero image kept as requested:
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA5ROy54-2zfrfuBeMUD2FnYfOfB7RsR5th76M-VMBeqrmOZe0AAzRxQUh1h9a_c1ly2pkIpkhvk3cuoLeHZNbk1bUfJ1P3bsCqubl6aDi8S0dOp2ytGVceuzyzQqDIunyXEA_rlEw9bsGDcM3Jy0MldKOGkGEwaXUGJUe78w8xHCPzITx1RBdqNlflybQoaK1yq1aVW5h6I-Or8AG3IzY3sgJTQPp9_yVRbauSl3teifX_prEdNDWvC_B5WYCRnMr9jNIeGhFlgZyp"
                */}
                {/* Floating UI Elements */}
                <div className="absolute -top-6 -left-6 glass-panel bg-white/80 p-4 rounded-lg shadow-xl animate-bounce" style={{ animationDuration: '3s' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center">
                      <span className="material-symbols-outlined text-on-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>pets</span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-on-surface">Walk Scheduled</p>
                      <p className="text-[10px] text-on-surface-variant">Today, 2:00 PM</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-10 -right-4 glass-panel bg-white/80 p-5 rounded-lg shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>health_and_safety</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-on-surface">Health Score: 98%</p>
                      <div className="w-24 h-1.5 bg-surface-container rounded-full mt-1">
                        <div className="w-[98%] h-full bg-primary rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Background Orbs */}
          <div className="absolute top-0 right-0 -z-10 w-1/3 h-1/2 bg-primary-container/20 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-0 left-0 -z-10 w-1/3 h-1/2 bg-tertiary-container/20 blur-[120px] rounded-full"></div>
        </section>

        {/* Trust/Stats Section */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="bg-surface-container-low rounded-xl py-12 px-8 flex flex-wrap justify-around items-center gap-12 text-center">
              <div>
                <h3 className="font-headline text-4xl font-extrabold text-primary mb-2">3-5 min</h3>
                <p className="text-on-surface-variant font-medium">Booking Time</p>
              </div>
              <div className="h-12 w-px bg-outline-variant/20 hidden md:block"></div>
              <div>
                <h3 className="font-headline text-4xl font-extrabold text-primary mb-2">98%</h3>
                <p className="text-on-surface-variant font-medium">Happy Users</p>
              </div>
              <div className="h-12 w-px bg-outline-variant/20 hidden md:block"></div>
              <div>
                <h3 className="font-headline text-4xl font-extrabold text-primary mb-2">1500+</h3>
                <p className="text-on-surface-variant font-medium">Pets Served</p>
              </div>
              <div className="flex items-center gap-6 w-full lg:w-auto justify-center opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                <span className="material-symbols-outlined text-4xl">verified_user</span>
                <span className="material-symbols-outlined text-4xl">workspace_premium</span>
                <span className="material-symbols-outlined text-4xl">health_metrics</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="text-center mb-20">
              <h2 className="font-headline text-4xl md:text-5xl font-extrabold mb-4">Centralized Excellence</h2>
              <p className="text-on-surface-variant max-w-2xl mx-auto text-lg">Everything you need to give your pet the life they deserve, powered by intelligent technology and a caring community.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="bg-surface-container-lowest p-10 rounded-xl shadow-[0_20px_50px_rgba(0,107,100,0.04)] hover:shadow-[0_30px_60px_rgba(0,107,100,0.08)] transition-all duration-300">
                <div className="w-16 h-16 rounded-lg bg-primary-container/30 flex items-center justify-center mb-8">
                  <span className="material-symbols-outlined text-primary text-3xl">hub</span>
                </div>
                <h4 className="font-headline text-2xl font-bold mb-4">Smart Matching</h4>
                <p className="text-on-surface-variant leading-relaxed">Find the perfect sitter or groomer based on your pet's personality and specific care needs.</p>
                <Link className="inline-flex mt-6 text-primary font-headline font-bold items-center gap-2 hover:gap-3 transition-all" to="/marketplace">
                  Explore Smart Matching <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </Link>
              </div>
              
              <div className="bg-surface-container-lowest p-10 rounded-xl shadow-[0_20px_50px_rgba(0,107,100,0.04)] hover:shadow-[0_30px_60px_rgba(0,107,100,0.08)] transition-all duration-300">
                <div className="w-16 h-16 rounded-lg bg-secondary-container/30 flex items-center justify-center mb-8">
                  <span className="material-symbols-outlined text-secondary text-3xl">chat</span>
                </div>
                <h4 className="font-headline text-2xl font-bold mb-4">Vet Guidance</h4>
                <p className="text-on-surface-variant leading-relaxed">Get professional veterinary guidance through secure appointments and in-app messaging support.</p>
                <Link className="inline-flex mt-6 text-primary font-headline font-bold items-center gap-2 hover:gap-3 transition-all" to="/book">
                  Book a Vet <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </Link>
              </div>
              
              <div className="bg-surface-container-lowest p-10 rounded-xl shadow-[0_20px_50px_rgba(0,107,100,0.04)] hover:shadow-[0_30px_60px_rgba(0,107,100,0.08)] transition-all duration-300">
                <div className="w-16 h-16 rounded-lg bg-tertiary-container/30 flex items-center justify-center mb-8">
                  <span className="material-symbols-outlined text-tertiary text-3xl">clinical_notes</span>
                </div>
                <h4 className="font-headline text-2xl font-bold mb-4">Health Records</h4>
                <p className="text-on-surface-variant leading-relaxed">Securely store and track vaccinations, treatments, and dietary schedules in one digital hub.</p>
                <Link className="inline-flex mt-6 text-primary font-headline font-bold items-center gap-2 hover:gap-3 transition-all" to="/reports">
                  Manage Records <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </Link>
              </div>
              
              <div className="bg-surface-container-lowest p-10 rounded-xl shadow-[0_20px_50px_rgba(0,107,100,0.04)] hover:shadow-[0_30px_60px_rgba(0,107,100,0.08)] transition-all duration-300">
                <div className="w-16 h-16 rounded-lg bg-error-container/20 flex items-center justify-center mb-8">
                  <span className="material-symbols-outlined text-error text-3xl">location_on</span>
                </div>
                <h4 className="font-headline text-2xl font-bold mb-4">Emergency Locator</h4>
                <p className="text-on-surface-variant leading-relaxed">Instantly locate the nearest 24/7 pet hospitals and emergency services during critical moments.</p>
                <Link className="inline-flex mt-6 text-primary font-headline font-bold items-center gap-2 hover:gap-3 transition-all" to="/emergency">
                  Open Emergency Map <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </Link>
              </div>
              
              <div className="bg-surface-container-lowest p-10 rounded-xl shadow-[0_20px_50px_rgba(0,107,100,0.04)] hover:shadow-[0_30px_60px_rgba(0,107,100,0.08)] transition-all duration-300 lg:col-span-2">
                <div className="flex flex-col md:flex-row gap-10 items-center">
                  <div className="flex-1">
                    <div className="w-16 h-16 rounded-lg bg-primary-container/30 flex items-center justify-center mb-8">
                      <span className="material-symbols-outlined text-primary text-3xl">forum</span>
                    </div>
                    <h4 className="font-headline text-2xl font-bold mb-4">Community Chat</h4>
                    <p className="text-on-surface-variant leading-relaxed">Connect with other pet parents, share tips, and build lasting friendships in our exclusive sanctuary.</p>
                    <Link className="inline-flex mt-6 text-primary font-headline font-bold items-center gap-2 hover:gap-3 transition-all" to="/community">
                      Join Community <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                    </Link>
                  </div>
                  <div className="flex-1 w-full bg-surface-container rounded-lg p-6">
                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-tertiary"></div>
                        <div className="bg-white p-3 rounded-tr-lg rounded-b-lg text-xs shadow-sm text-slate-800">My puppy just lost her first tooth! Normal?</div>
                      </div>
                      <div className="flex gap-3 flex-row-reverse">
                        <div className="w-8 h-8 rounded-full bg-primary"></div>
                        <div className="bg-primary text-on-primary p-3 rounded-tl-lg rounded-b-lg text-xs shadow-sm">Completely normal! It's an exciting milestone.</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Marketplace Section */}
        <section id="services" className="py-32 bg-surface-container-low/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
              <div>
                <h2 className="font-headline text-4xl md:text-5xl font-extrabold mb-4">Expert Marketplace</h2>
                <p className="text-on-surface-variant max-w-xl text-lg">Curated professionals ready to pamper your loved ones.</p>
              </div>
              <Link className="text-primary font-headline font-bold flex items-center gap-2 hover:gap-4 transition-all" to="/marketplace">
                View All Services <span className="material-symbols-outlined">arrow_forward</span>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500">
                <div className="relative h-64 overflow-hidden">
                  <img className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Veterinary Clinic" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBY8zfSHOISra1hAKQVaMujcBM5bmscNzelQGx726HHtwevkHh84VijnHF8gsQxACFkLzlbW8tGkNpjibMPhpEGx9Pa7OtuuHwzUKXjLdPKtJtYluC4SsQMmt3TR7Uv5MaHjGlAqNza5NciAIKhUAEDmQZYAUaR6kVefpAOSCU0ej7sjJyJ464Y_SuJYPHYJSAOUSQ-nYbyNlrqSNhrjOVtxvUQN8qTQyz6L7hXtWmMATSC1p6jIf5_rNKGlU5LS3Sk1VlpSfkk3bYK"/>
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-primary">Top Rated</div>
                </div>
                <div className="p-8">
                  <h5 className="font-headline text-xl font-bold mb-3">Veterinary Care</h5>
                  <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">Full medical checkups, dental cleanings, and emergency surgeries by certified experts.</p>
                  <Link className="block w-full py-3 rounded-full border border-outline-variant/30 font-bold hover:bg-primary hover:text-white transition-all text-on-surface text-center" to="/book">Find a Clinic</Link>
                </div>
              </div>
              
              <div className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500">
                <div className="relative h-64 overflow-hidden">
                  <img className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Grooming" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAKR0nr6YfShSm_fV-QtmmQ0zyoe6yTKvsyzKohI-WzOBUxOZURR-PYPjUviARKaFLzVUARiuqBSzZ1OopiDFH2MGcjLdMqXbU691NRB1hDHmWUOe9_UZWl-lUsl38ePgCuqIhNB5O_TtGvWNujgD5APJ2drzg10gJcO_gFiAyJttLHTWS7KvUBzIzxKCvj6oGB2IH4buzWfQgdyywPAsH8b-UClA9M9iJbiOkJUOcVLZr_dn5tiuV-Zr1lDG6_A-mNcVLcd7RYCf3E"/>
                </div>
                <div className="p-8">
                  <h5 className="font-headline text-xl font-bold mb-3">Professional Grooming</h5>
                  <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">Luxury spas and styling services to keep your pet looking their absolute best and feeling fresh.</p>
                  <Link className="block w-full py-3 rounded-full border border-outline-variant/30 font-bold hover:bg-primary hover:text-white transition-all text-on-surface text-center" to="/book">Book Groomer</Link>
                </div>
              </div>

              <div className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500">
                <div className="relative h-64 overflow-hidden">
                  <img className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Daycare" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDTtP6MMnMkd9F5bTmZOEjETb6Y1_zmOeMYVhujrWQsp8hJQGskPK4cCdKLj68K4OcOChayWGdjbUYMJR5tK8rUmQq41sYnQve-fRvrV7FetyV8xTR_Yt-RNYD9Jwgj_xWP3GO2nTJbqjolSjaA01Q1b9SJcPsCP7wwx4VGq1mCyr6h-rV9LRLgI28ulJ_bkpu1lQU6HtyLiFqWPExVgUEATo_x62DiKDTe1BI8ittcMnnoYGQz3fMItGpGmZHrkU3bIzZkRV367JkH"/>
                </div>
                <div className="p-8">
                  <h5 className="font-headline text-xl font-bold mb-3">Pet Daycare</h5>
                  <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">Safe, social environments where your pets can play and learn while you're away at work.</p>
                  <Link className="block w-full py-3 rounded-full border border-outline-variant/30 font-bold hover:bg-primary hover:text-white transition-all text-on-surface text-center" to="/book">Search Daycare</Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="text-center mb-20">
              <h2 className="font-headline text-4xl md:text-5xl font-extrabold mb-4">Simple, Transparent Pricing</h2>
              <p className="text-on-surface-variant max-w-xl mx-auto text-lg">Choose the care plan that fits your family's needs.</p>
              <div className="mt-7 inline-flex rounded-full bg-surface-container-low p-1.5 border border-outline-variant/20">
                <button
                  className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${billingCycle === 'monthly' ? 'bg-primary text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                  onClick={() => setBillingCycle('monthly')}
                  type="button"
                >
                  Monthly
                </button>
                <button
                  className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${billingCycle === 'yearly' ? 'bg-primary text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                  onClick={() => setBillingCycle('yearly')}
                  type="button"
                >
                  Yearly (2 months free)
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
              <div className="bg-surface-container-low p-10 rounded-xl">
                <h6 className="font-headline text-xl font-bold mb-2">Basic</h6>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold">$0</span>
                  <span className="text-on-surface-variant">{billingCycle === 'monthly' ? '/mo' : '/yr'}</span>
                </div>
                <ul className="space-y-4 mb-10">
                  <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Health Tracking</li>
                  <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Community Access</li>
                  <li className="flex items-center gap-3 text-sm opacity-50"><span className="material-symbols-outlined text-xl">block</span> 24/7 Vet Support</li>
                </ul>
                <Link className="block w-full py-3 rounded-full border-2 border-outline font-bold hover:bg-surface-container-high transition-all text-on-surface text-center" to="/auth">Get Started</Link>
              </div>
              
              <div className="relative bg-gradient-to-br from-primary to-primary-dim p-12 rounded-xl shadow-2xl shadow-primary/30 transform scale-105 z-10 text-on-primary">
                <div className="absolute -top-4 right-10 bg-secondary px-4 py-1 rounded-full text-on-secondary font-bold text-xs uppercase tracking-widest">Most Popular</div>
                <h6 className="font-headline text-2xl font-bold mb-2">Pro Care</h6>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-5xl font-extrabold">${billingCycle === 'monthly' ? '29' : '290'}</span>
                  <span className="opacity-80">{billingCycle === 'monthly' ? '/mo' : '/yr'}</span>
                </div>
                <ul className="space-y-5 mb-12">
                  <li className="flex items-center gap-4"><span className="material-symbols-outlined text-on-primary text-2xl">check_circle</span> Everything in Basic</li>
                  <li className="flex items-center gap-4"><span className="material-symbols-outlined text-on-primary text-2xl">check_circle</span> Priority Vet Guidance</li>
                  <li className="flex items-center gap-4"><span className="material-symbols-outlined text-on-primary text-2xl">check_circle</span> Priority Matching</li>
                  <li className="flex items-center gap-4"><span className="material-symbols-outlined text-on-primary text-2xl">check_circle</span> 10% Off Marketplace</li>
                </ul>
                <button className="w-full py-4 rounded-full bg-white text-primary font-headline font-bold text-lg hover:scale-105 active:scale-95 transition-all shadow-lg" onClick={() => openPaymentCheckout('PRO')} type="button">Choose Pro Care</button>
              </div>

              <div className="bg-surface-container-low p-10 rounded-xl">
                <h6 className="font-headline text-xl font-bold mb-2">Premium Wellness</h6>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold">${billingCycle === 'monthly' ? '59' : '590'}</span>
                  <span className="text-on-surface-variant">{billingCycle === 'monthly' ? '/mo' : '/yr'}</span>
                </div>
                <ul className="space-y-4 mb-10">
                  <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Everything in Pro</li>
                  <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Quarterly Pet Spa Day</li>
                  <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Annual Medical Checkup</li>
                  <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Dedicated Concierge</li>
                </ul>
                <button className="w-full py-3 rounded-full border-2 border-outline font-bold hover:bg-surface-container-high transition-all text-on-surface" onClick={() => openPaymentCheckout('PREMIUM')} type="button">Get Premium</button>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-32 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <h2 className="font-headline text-4xl font-extrabold mb-20 text-center text-on-surface">Loved by 10,000+ Pet Parents</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
              <div className="relative p-10 rounded-xl bg-surface-container-low border border-outline-variant/10">
                <span className="material-symbols-outlined text-5xl text-primary/20 absolute top-6 right-8">format_quote</span>
                <p className="text-on-surface-variant text-lg leading-relaxed mb-8 italic">"PetConnect changed the way I care for Luna. The emergency locator saved us during a scary late-night fever."</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden">
                    <img alt="Sarah" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA012GalSvtPRatOqtOAEWkiPeAoxQlOWXCMCTsAoFTmVsnnUm_qoPtqCg5j_CSae-5TTWtwqJiSj2bwJeNy5gOZkCnHqwkjUcYVY14PGc7E3Oh-u7WpQtws9ka63OCmMToJYpAYYTtGEKVU7IHNIIMlnKlBF6_U3-obE-bnC-6H9x2wMcoOfois4P7cU84HjWR8ix3H1Ym3cwf6fKIW-bLQnNZatgChwaepPQEsAvEjRHJSJiHBsKN1X9nz0TpYvrvbPVSNEbmxVe1"/>
                  </div>
                  <div>
                    <h6 className="font-bold text-on-surface">Sarah Jenkins</h6>
                    <p className="text-xs text-on-surface-variant">Luna's Mom (Cat)</p>
                  </div>
                </div>
              </div>
              
              <div className="relative p-10 rounded-xl bg-surface-container-low border border-outline-variant/10">
                <span className="material-symbols-outlined text-5xl text-primary/20 absolute top-6 right-8">format_quote</span>
                <p className="text-on-surface-variant text-lg leading-relaxed mb-8 italic">"The marketplace groomers are top-notch. Buster actually enjoys his spa days now. Five stars!"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden">
                    <img alt="Michael" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBFZ07yHIi4s1d-QisSAuKKwfXV8Skfh5wCY8Lw7_Ep_ac1DJeQ0_8mjN-9Fn_bUdzoAMjVEYser0nrd3W5QOdMFzbIX_4l_R-HDzM5mfpvkOQ7yqKTyCUGhxNYDfhyU4cTz-hYlmkz4yIXbGpZLn1YmTT06Na9lF7g_rabKQ0vXJysGpqZYa9y9qP7ZRiZdIXmBsZnTibvXWvww5eZ0mQcVh7z2v1h7ZzDmiDP97Pi7qGVTJEIPWNnja-FTmtOAg20NqSFD7Y4gpdd"/>
                  </div>
                  <div>
                    <h6 className="font-bold text-on-surface">Michael Chen</h6>
                    <p className="text-xs text-on-surface-variant">Buster's Dad (Beagle)</p>
                  </div>
                </div>
              </div>

              <div className="relative p-10 rounded-xl bg-surface-container-low border border-outline-variant/10">
                <span className="material-symbols-outlined text-5xl text-primary/20 absolute top-6 right-8">format_quote</span>
                <p className="text-on-surface-variant text-lg leading-relaxed mb-8 italic">"As a busy professional, the smart matching makes finding sitters effortless. I never worry about my parrot's care."</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden">
                    <img alt="Elena" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCwktgOtKmTs8_GQO58Tosp2lE8anGgIWGYdEPyA7Q7_KifjBhehAnD7FybadbLkDCgRD0i-sabZnBVxF7NYuSTtR63l4jUViWxjx1dGvdYKwLKWfiDEsHvB9qQk6p_I0RfU1SGVqfpU8Hvyje1DbKAqz4ISrqzf5eNoTJ1tFGOSucVeCmMbxy7-nShCGPDPgdT1C_hDNzT6VPQ-8XJoQt5mxdLI793dhB645Tw5XWYeqlwBLLvdS4hP4zvhc_7LlbOALSF5AUhD0ql"/>
                  </div>
                  <div>
                    <h6 className="font-bold text-on-surface">Elena Rodriguez</h6>
                    <p className="text-xs text-on-surface-variant">Rio's Guardian (Macaw)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-24 px-4 sm:px-6 md:px-8">
          <div className="max-w-6xl mx-auto bg-slate-900 rounded-[3rem] overflow-hidden relative">
            <div className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none" style={{backgroundImage: "url('https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&q=80&w=1200')"}}></div>
            <div className="relative z-10 px-12 py-24 text-center max-w-3xl mx-auto">
              <h2 className="font-headline text-4xl md:text-6xl font-extrabold text-white mb-8">Keep Your Pet Happy &amp; Healthy</h2>
              <p className="text-white/80 text-xl mb-12">Join thousands of pet parents who trust PetConnect for every milestone, every day.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="bg-primary text-on-primary px-10 py-5 rounded-full font-headline font-bold text-xl hover:scale-105 transition-all" onClick={() => navigate('/auth')} type="button">Veterinarians</button>
                <Link className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-10 py-5 rounded-full font-headline font-bold text-xl hover:bg-white/20 transition-all" to="/auth">Caretakers</Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="w-full rounded-t-[3rem] mt-20 bg-surface-container">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 max-w-7xl mx-auto px-12 py-16">
          <div className="col-span-1 md:col-span-1">
            <span className="text-xl font-bold text-on-surface font-headline mb-6 block">PetConnect</span>
            <p className="text-on-surface-variant text-sm leading-relaxed mb-8">
              © 2026 PetConnect. The Digital Sanctuary for your pets. Providing love and technology in one unified space.
            </p>
            <div className="flex gap-4">
              <button className="material-symbols-outlined text-outline hover:text-primary transition-colors cursor-pointer" onClick={() => setNotice('Follow us links will be available after launch.')} type="button">social_leaderboard</button>
              <button className="material-symbols-outlined text-outline hover:text-primary transition-colors cursor-pointer" onClick={() => setNotice('Instagram page is under setup for demo mode.')} type="button">photo_camera</button>
              <button className="material-symbols-outlined text-outline hover:text-primary transition-colors cursor-pointer" onClick={() => scrollToSection('contact')} type="button">alternate_email</button>
            </div>
          </div>
          <div>
            <h6 className="font-headline font-bold mb-6 text-on-surface">Features</h6>
            <ul className="space-y-4">
              <li><button className="text-on-surface-variant text-sm hover:text-primary transition-colors" onClick={() => scrollToSection('features')} type="button">Smart Matching</button></li>
              <li><button className="text-on-surface-variant text-sm hover:text-primary transition-colors" onClick={() => scrollToSection('features')} type="button">Book New Services</button></li>
              <li><button className="text-on-surface-variant text-sm hover:text-primary transition-colors" onClick={() => setNotice('Careers portal opening soon.')} type="button">Emergency SOS</button></li>
              <li><button className="text-on-surface-variant text-sm hover:text-primary transition-colors" onClick={() => scrollToSection('contact')} type="button">Community Chat</button></li>
            </ul>
          </div>
          <div>
            <h6 className="font-headline font-bold mb-6 text-on-surface">Legal</h6>
            <ul className="space-y-4">
              <li><button className="text-on-surface-variant text-sm hover:text-primary transition-colors" onClick={() => setNotice('Privacy policy page is in progress for demo.')} type="button">Privacy Policy</button></li>
              <li><button className="text-on-surface-variant text-sm hover:text-primary transition-colors" onClick={() => setNotice('Terms page is in progress for demo.')} type="button">Terms of Service</button></li>
            </ul>
          </div>
          <div>
            <h6 className="font-headline font-bold mb-6 text-on-surface">Get in Touch</h6>
            <form onSubmit={handleContactSubmit} className="space-y-3">
              <input 
                value={contactForm.name}
                onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                type="text" 
                required
                className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-xl px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-outline"
                placeholder="Your Name"
              />
              <input 
                value={contactForm.email}
                onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                type="email" 
                required
                className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-xl px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-outline"
                placeholder="Email Address"
              />
              <textarea 
                value={contactForm.message}
                onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                required
                rows="3"
                className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-xl px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all resize-none placeholder:text-outline"
                placeholder="Message"
              ></textarea>
              <button disabled={contactStatus === "Sending..."} type="submit" className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold text-sm hover:opacity-90 transition-all disabled:opacity-70 flex justify-center items-center gap-2">
                <span>{contactStatus === "Sending..." ? "Sending..." : "Send Message"}</span>
                <span className="material-symbols-outlined text-[15px]">send</span>
              </button>
            </form>
          </div>
        </div>
      </footer>

      {notice && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[80] bg-slate-900 text-white px-5 py-3 rounded-full shadow-xl text-sm font-medium">
          {notice}
        </div>
      )}

      {showPaymentModal && selectedPlan && (
        <div className="fixed inset-0 z-[90] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest font-bold text-primary">Secure Checkout</p>
                <h3 className="font-headline text-2xl font-extrabold text-slate-900 mt-1">{selectedPlan.label}</h3>
                <p className="text-slate-500 text-sm mt-1">${selectedPlan.amount}{selectedPlan.billing}</p>
              </div>
              <button className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600" onClick={closePaymentCheckout} type="button">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form className="p-6 space-y-4" onSubmit={handlePaymentSubmit}>
              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary"
                onChange={(e) => setPaymentForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Cardholder Name"
                required
                value={paymentForm.name}
              />
              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary"
                inputMode="numeric"
                maxLength={19}
                onChange={(e) => setPaymentForm((prev) => ({ ...prev, cardNumber: e.target.value }))}
                placeholder="Card Number"
                required
                value={paymentForm.cardNumber}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary"
                  maxLength={5}
                  onChange={(e) => setPaymentForm((prev) => ({ ...prev, expiry: e.target.value }))}
                  placeholder="MM/YY"
                  required
                  value={paymentForm.expiry}
                />
                <input
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary"
                  inputMode="numeric"
                  maxLength={4}
                  onChange={(e) => setPaymentForm((prev) => ({ ...prev, cvv: e.target.value }))}
                  placeholder="CVV"
                  required
                  value={paymentForm.cvv}
                />
              </div>
              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary"
                onChange={(e) => setPaymentForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="Receipt Email"
                required
                type="email"
                value={paymentForm.email}
              />

              {paymentStatus === 'success' && (
                <p className="rounded-xl bg-emerald-50 text-emerald-700 text-sm font-semibold px-4 py-3">Payment captured. Activating your account...</p>
              )}

              <button
                className="w-full rounded-xl bg-primary text-white font-bold py-3.5 disabled:opacity-70"
                disabled={paymentStatus === 'processing' || paymentStatus === 'success'}
                type="submit"
              >
                {paymentStatus === 'processing' ? 'Processing Payment...' : `Pay $${selectedPlan.amount} Securely`}
              </button>

              <p className="text-[11px] text-slate-400 text-center">Protected checkout powered by PetConnect Pay.</p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
