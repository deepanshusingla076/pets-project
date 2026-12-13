import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { createBooking, getMyPets, getProviders, getUnavailableSlots } from '../lib/api';
import DashboardLayout from '../components/DashboardLayout';

const SERVICES = [
  { id: "vet_consultation", label: "Vet Consultation", icon: "stethoscope", providerRole: "vet", price: 60, duration: 45, color: "bg-blue-50 border-blue-100 text-blue-700" },
  { id: "grooming", label: "Full Grooming", icon: "content_cut", providerRole: "caretaker", price: 85, duration: 120, color: "bg-purple-50 border-purple-100 text-purple-700" },
  { id: "dog_walking", label: "Dog Walking", icon: "directions_walk", providerRole: "caretaker", price: 30, duration: 60, color: "bg-green-50 border-green-100 text-green-700" },
  { id: "vaccination", label: "Vaccination", icon: "vaccines", providerRole: "vet", price: 45, duration: 30, color: "bg-amber-50 border-amber-100 text-amber-700" },
  { id: "wellness_exam", label: "Wellness Exam", icon: "health_and_safety", providerRole: "vet", price: 75, duration: 60, color: "bg-primary/5 border-primary/10 text-primary" },
  { id: "home_care", label: "Home Pet Care", icon: "home", providerRole: "caretaker", price: 40, duration: 120, color: "bg-red-50 border-red-100 text-red-700" },
];

const TIME_SLOTS = ["09:00 AM", "10:30 AM", "12:00 PM", "02:00 PM", "03:30 PM", "05:00 PM"];
const getProviderRating = (provider) => {
  const value = Number(provider?.rating);
  return Number.isFinite(value) ? value : 0;
};

export default function BookServicePage() {
  const [step, setStep] = useState(1);
  const [pets, setPets] = useState([]);
  const [providers, setProviders] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [selectedPet, setSelectedPet] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedDuration, setSelectedDuration] = useState(60);
  const [loading, setLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [unavailableSlots, setUnavailableSlots] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');
  const [availabilityRetry, setAvailabilityRetry] = useState(0);
  const [providersLoading, setProvidersLoading] = useState(false);
  const [providersError, setProvidersError] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const today = new Date();
  const [calMonth, setCalMonth] = useState({ month: today.getMonth(), year: today.getFullYear() });

  useEffect(() => {
    const stored = localStorage.getItem("petconnect_user");
    if (!stored) { navigate('/auth'); return; }
    getMyPets().then(data => { setPets(data); if (data.length > 0) setSelectedPet(data[0]); }).catch(console.error);

  }, [navigate]);

  const isCaretakerService = selectedService?.providerRole === 'caretaker';

  useEffect(() => {
    if (!selectedService || selectedService.providerRole === 'caretaker') return;
    setProvidersLoading(true);
    setProvidersError('');
    setSelectedProvider(null);
    getProviders(selectedService.providerRole)
      .then(data => {
        const providerList = Array.isArray(data) ? data : [];
        // Filter providers by selected service if they have services defined
        const filteredProviders = providerList.filter(prov => {
          if (!prov.services || prov.services.length === 0) return true;
          return prov.services.includes(selectedService.id) || prov.services.includes(selectedService.label);
        });
        setProviders(filteredProviders);
        // auto-select from URL param
        const pid = searchParams.get("providerId");
        if (pid) {
          const found = filteredProviders.find(p => p._id === pid);
          if (found) setSelectedProvider(found);
        }
      })
      .catch((err) => {
        console.error(err);
        setProvidersError('Unable to load providers at the moment. Please try again.');
        setProviders([]);
      })
      .finally(() => setProvidersLoading(false));
  }, [searchParams, selectedService]);

  useEffect(() => {
    if (isCaretakerService || !selectedProvider || !selectedDate) {
      setUnavailableSlots([]);
      setAvailabilityLoading(false);
      setAvailabilityError('');
      return;
    }

    let active = true;
    setAvailabilityLoading(true);
    setAvailabilityError('');
    setUnavailableSlots([]);
    getUnavailableSlots(selectedProvider._id, selectedDate.toISOString())
      .then((slots) => {
        if (active) setUnavailableSlots(slots);
      })
      .catch((error) => {
        console.error(error);
        if (active) {
          setUnavailableSlots([]);
          setAvailabilityError(error.message || "Could not check the doctor's available times. Try again.");
        }
      })
      .finally(() => {
        if (active) setAvailabilityLoading(false);
      });

    return () => {
      active = false;
    };
  }, [availabilityRetry, isCaretakerService, selectedDate, selectedProvider]);

  // Computed price — uses doctor's prorated rate if available, else fallback service price
  const computedPrice = (selectedProvider && selectedProvider.hourlyRate > 0)
    ? Math.round(selectedProvider.hourlyRate * (selectedDuration / 60))
    : Math.round((selectedService?.price || 0) * (selectedDuration / 60));

  const handleBooking = async () => {
    if (!selectedService || !selectedPet || !selectedDate || !selectedTime) return;
    if (!isCaretakerService && !selectedProvider) return;

    const bookingData = {
      petId: selectedPet._id,
      petName: selectedPet.name,
      providerId: selectedProvider?._id,
      providerName: selectedProvider?.name,
      providerRole: selectedService.providerRole,
      isOpenRequest: isCaretakerService,
      serviceName: selectedService.label,
      date: selectedDate.toISOString(),
      timeSlot: selectedTime,
      price: computedPrice,
      durationMinutes: selectedDuration,
    };

    if (isCaretakerService) {
      navigate('/payment', { state: { bookingData } });
      return;
    }

    setBookingError('');
    setLoading(true);
    try {
      await createBooking(bookingData);
      navigate('/my-bookings', {
        state: { requestSent: true, providerName: selectedProvider.name },
      });
    } catch (error) {
      console.error(error);
      setBookingError(error.message || 'Unable to send your appointment request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();
  const monthName = (m) => new Date(2000, m, 1).toLocaleString('default', { month: 'long' });

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 md:py-12">
          <div className="flex flex-col lg:flex-row gap-10 md:gap-14">
            <div className="w-full lg:w-1/3 space-y-8">
              <div>
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 font-headline leading-[1.1] mb-3">Book a <span className="text-primary italic">Visit</span></h1>
                <p className="text-slate-500 text-[15px] font-medium">Schedule professional care in just a few clicks.</p>
              </div>

              <div className="hidden md:block space-y-0">
                {(isCaretakerService
                  ? [
                      { n: 1, label: "Select Service", sub: selectedService?.label || "What does your pet need?" },
                      { n: 2, label: "Select Pet", sub: selectedPet?.name || "Which pet?" },
                      { n: 3, label: "Date & Time", sub: selectedDate ? `${selectedDate.toDateString()} ${selectedTime || ''}` : "When?" },
                    ]
                  : [
                      { n: 1, label: "Select Service", sub: selectedService?.label || "What does your pet need?" },
                      { n: 2, label: "Choose Veterinarian", sub: selectedProvider?.name || "Pick a vet" },
                      { n: 3, label: "Select Pet", sub: selectedPet?.name || "Which pet?" },
                      { n: 4, label: "Date & Time", sub: selectedDate ? `${selectedDate.toDateString()} ${selectedTime || ''}` : "When?" },
                    ]
                ).map((s, i, arr) => (
                  <div key={s.n} className="flex gap-5 items-start pb-12 relative group cursor-pointer" onClick={() => step > s.n && setStep(s.n)}>
                    {i < arr.length - 1 && <div className="absolute left-[1.1rem] top-10 bottom-0 w-[3px] bg-slate-100"></div>}
                    <div className={`z-10 w-9 h-9 rounded-full flex items-center justify-center ring-[6px] shadow-md transition-all ${step > s.n ? 'bg-primary ring-primary/20 text-white' : step === s.n ? 'bg-primary-container ring-primary-container/30 text-primary border border-primary/20' : 'bg-white border-2 border-slate-200 text-slate-400 ring-transparent'}`}>
                      {step > s.n ? <span className="material-symbols-outlined text-[16px]" style={{fontVariationSettings: "'FILL' 1"}}>check</span> : <span className="font-bold text-[14px]">{s.n}</span>}
                    </div>
                    <div className="space-y-1 pt-1">
                      <p className={`font-headline font-bold text-[15px] ${step === s.n ? 'text-primary' : step > s.n ? 'text-slate-700' : 'text-slate-400'}`}>{s.label}</p>
                      <p className="text-[13px] text-slate-400 font-medium truncate max-w-[180px]">{s.sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              {(selectedService || selectedProvider || selectedPet || selectedDate) && (
                <div className="bg-surface-container-low p-6 rounded-[2rem] space-y-4 shadow-sm border border-outline-variant/10">
                  <h3 className="font-headline font-extrabold text-[1.1rem] text-slate-800">Booking Summary</h3>
                  {selectedService && <div className="flex justify-between items-center text-[14px]"><span className="text-slate-500">Service</span><span className="font-bold text-slate-800">{selectedService.label}</span></div>}
                  {selectedProvider && <div className="flex justify-between items-center text-[14px]"><span className="text-slate-500">Provider</span><span className="font-bold text-slate-800">{selectedProvider.name}</span></div>}
                  {isCaretakerService && <div className="flex justify-between items-center text-[14px]"><span className="text-slate-500">Caretaker</span><span className="font-bold text-primary">Any available caretaker</span></div>}
                  {selectedPet && <div className="flex justify-between items-center text-[14px]"><span className="text-slate-500">Pet</span><span className="font-bold text-slate-800">{selectedPet.name}</span></div>}
                  {selectedDate && <div className="flex justify-between items-center text-[14px]"><span className="text-slate-500">Date</span><span className="font-bold text-slate-800">{selectedDate.toDateString()}</span></div>}
                  {selectedTime && <div className="flex justify-between items-center text-[14px]"><span className="text-slate-500">Time</span><span className="font-bold text-slate-800">{selectedTime}</span></div>}
                  {selectedService && (
                    <>
                      <div className="h-[2px] w-full bg-slate-200/60 rounded-full"></div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Total</span>
                        <span className="text-[1.5rem] font-black text-primary font-headline">₹{computedPrice}</span>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="w-full lg:w-2/3 space-y-6">
              {step === 1 && (
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-800 font-headline mb-6">What service do you need?</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {SERVICES.map(svc => (
                      <button
                        key={svc.id}
                        onClick={() => { setSelectedService(svc); setStep(2); }}
                        className={`p-6 rounded-2xl border-2 text-left transition-all hover:shadow-md hover:-translate-y-0.5 ${svc.color}`}
                      >
                        <span className={`material-symbols-outlined text-[32px] mb-3 block`} style={{fontVariationSettings: "'FILL' 1"}}>{svc.icon}</span>
                        <h4 className="font-bold text-[16px] mb-1">{svc.label}</h4>
                        <div className="flex items-center gap-3 text-[13px] opacity-70">
                          <span>Flexible Duration</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && isCaretakerService && (
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-800 font-headline mb-2">Which pet needs care?</h2>
                  <p className="text-slate-500 mb-6 text-[14px]">A caretaker will review your pet and accept the booking.</p>
                  {pets.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-[2rem] border border-outline-variant/10">
                      <span className="material-symbols-outlined text-[48px] text-slate-200 block mb-3">pets</span>
                      <p className="text-slate-500 mb-4">No pets found. Add a pet first!</p>
                      <Link to="/pet-profile" className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim transition-all">Add a Pet</Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {pets.map(pet => (
                        <button
                          key={pet._id}
                          onClick={() => { setSelectedPet(pet); setStep(3); }}
                          className={`p-5 rounded-2xl border-2 text-left transition-all hover:shadow-md hover:-translate-y-0.5 flex items-center gap-4 ${selectedPet?._id === pet._id ? 'border-primary bg-primary/5' : 'border-slate-100 bg-white hover:border-primary/30'}`}
                        >
                          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0">
                            <img src={pet.imageUrl || `https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=200`} alt={pet.name} className="w-full h-full object-cover" onError={e => { e.target.onerror=null; e.target.src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=200"; }} />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-[16px]">{pet.name}</h4>
                            <p className="text-[13px] text-slate-500">{pet.species} {pet.breed ? `• ${pet.breed}` : ''}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  <button onClick={() => setStep(1)} className="mt-6 flex items-center gap-2 text-slate-500 font-bold hover:text-slate-800 transition-colors text-[14px]">
                    <span className="material-symbols-outlined">arrow_back</span> Back to Services
                  </button>
                </div>
              )}

              {step === 2 && !isCaretakerService && (
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-800 font-headline mb-2">Choose a {selectedService?.providerRole === 'vet' ? 'Veterinarian' : 'Caretaker'}</h2>
                  <p className="text-slate-500 mb-6 text-[14px]">Registered professionals on PetConnect</p>
                  {providersLoading ? (
                    <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
                  ) : providersError ? (
                    <div className="text-center py-12 bg-white rounded-[2rem] border border-outline-variant/10">
                      <span className="material-symbols-outlined text-[48px] text-red-300 block mb-3">error</span>
                      <h3 className="font-bold text-slate-700 mb-2">Could not load providers</h3>
                      <p className="text-slate-400 text-sm mb-4">{providersError}</p>
                      <button onClick={() => setStep(1)} className="px-6 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all">← Back to Services</button>
                    </div>
                  ) : providers.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-[2rem] border border-outline-variant/10">
                      <span className="material-symbols-outlined text-[48px] text-slate-200 block mb-3">person_search</span>
                      <h3 className="font-bold text-slate-700 mb-2">No {selectedService?.providerRole === 'vet' ? 'Vets' : 'Caretakers'} Registered Yet</h3>
                      <p className="text-slate-400 text-sm mb-4">Ask a vet or caretaker to sign up on PetConnect to book with them.</p>
                      <button onClick={() => setStep(1)} className="px-6 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all">← Back to Services</button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {providers.map(prov => (
                        <button
                          key={prov._id}
                          onClick={() => { setSelectedProvider(prov); setSelectedTime(null); setStep(3); }}
                          className={`p-5 rounded-2xl border-2 text-left transition-all hover:shadow-md hover:-translate-y-0.5 ${selectedProvider?._id === prov._id ? 'border-primary bg-primary/5' : 'border-slate-100 bg-white hover:border-primary/30'}`}
                        >
                          <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-primary-container/40 flex items-center justify-center flex-shrink-0 text-primary font-bold text-xl shadow-inner">
                              {(prov?.name || "?").charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-slate-800 text-[16px] mb-0.5">{prov.name}</h4>
                              {prov.specialization && <p className="text-[12px] text-slate-500 mb-1">{prov.specialization}</p>}
                              <div className="flex items-center gap-3 text-[12px] text-slate-400 flex-wrap">
                                {prov.yearsExperience > 0 && <span>{prov.yearsExperience} yrs exp</span>}
                                {prov.hourlyRate > 0 && <span className="text-primary font-bold">₹{prov.hourlyRate}/hr</span>}
                                {getProviderRating(prov) > 0 && (
                                  <span className="flex items-center gap-1 text-amber-500">
                                    <span className="material-symbols-outlined text-[12px]" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                                    {getProviderRating(prov).toFixed(1)}
                                  </span>
                                )}
                              </div>
                              {prov.bio && <p className="text-[12px] text-slate-400 mt-1 line-clamp-2">{prov.bio}</p>}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  <button onClick={() => setStep(1)} className="mt-6 flex items-center gap-2 text-slate-500 font-bold hover:text-slate-800 transition-colors text-[14px]">
                    <span className="material-symbols-outlined">arrow_back</span> Back to Services
                  </button>
                </div>
              )}

              {step === 3 && !isCaretakerService && (
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-800 font-headline mb-6">Which pet is this for?</h2>
                  {pets.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-[2rem] border border-outline-variant/10">
                      <span className="material-symbols-outlined text-[48px] text-slate-200 block mb-3">pets</span>
                      <p className="text-slate-500 mb-4">No pets found. Add a pet first!</p>
                      <Link to="/pet-profile" className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim transition-all">Add a Pet</Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {pets.map(pet => (
                        <button
                          key={pet._id}
                          onClick={() => { setSelectedPet(pet); setStep(4); }}
                          className={`p-5 rounded-2xl border-2 text-left transition-all hover:shadow-md hover:-translate-y-0.5 flex items-center gap-4 ${selectedPet?._id === pet._id ? 'border-primary bg-primary/5' : 'border-slate-100 bg-white hover:border-primary/30'}`}
                        >
                          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0">
                            <img src={pet.imageUrl || `https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=200`} alt={pet.name} className="w-full h-full object-cover" onError={e => { e.target.onerror=null; e.target.src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=200"; }} />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-[16px]">{pet.name}</h4>
                            <p className="text-[13px] text-slate-500">{pet.species} {pet.breed ? `• ${pet.breed}` : ''}</p>
                            <p className={`text-[11px] font-bold mt-1 ${pet.healthStatus === 'HEALTHY' ? 'text-green-600' : 'text-yellow-600'}`}>{pet.healthStatus}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  <button onClick={() => setStep(2)} className="mt-6 flex items-center gap-2 text-slate-500 font-bold hover:text-slate-800 transition-colors text-[14px]">
                    <span className="material-symbols-outlined">arrow_back</span> Back
                  </button>
                </div>
              )}

              {((isCaretakerService && step === 3) || (!isCaretakerService && step === 4)) && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-extrabold text-slate-800 font-headline">Schedule your visit</h2>

                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-outline-variant/10">
                    <h4 className="font-extrabold text-slate-800 text-[1.1rem] font-headline mb-4">How long do you need?</h4>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                      {[30, 45, 60, 90, 120].map(dur => (
                        <button
                          key={dur}
                          onClick={() => setSelectedDuration(dur)}
                          className={`py-3 rounded-xl border-2 text-center transition-all text-[13px] font-bold ${selectedDuration === dur ? 'border-primary bg-primary/5 shadow-sm text-primary' : 'border-slate-100 hover:border-primary/40 bg-[#fafcfc] text-slate-600'}`}
                        >
                          {dur >= 60 ? (dur % 60 === 0 ? `${dur/60} hr${dur > 60 ? 's' : ''}` : `${Math.floor(dur/60)} hr ${dur%60} min`) : `${dur} min`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-outline-variant/10">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="font-extrabold text-slate-800 text-lg">{monthName(calMonth.month)} {calMonth.year}</h4>
                      <div className="flex gap-2">
                        <button onClick={() => setCalMonth(prev => ({ month: prev.month === 0 ? 11 : prev.month - 1, year: prev.month === 0 ? prev.year - 1 : prev.year }))} className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-500 border border-slate-100">
                          <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                        </button>
                        <button onClick={() => setCalMonth(prev => ({ month: prev.month === 11 ? 0 : prev.month + 1, year: prev.month === 11 ? prev.year + 1 : prev.year }))} className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-500 border border-slate-100">
                          <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-7 gap-y-4 gap-x-1 text-center">
                      {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                        <span key={d} className="text-[11px] font-black text-slate-400 uppercase tracking-widest pb-2">{d}</span>
                      ))}
                      {Array.from({ length: getFirstDayOfMonth(calMonth.month, calMonth.year) }).map((_, i) => (
                        <div key={`blank-${i}`} />
                      ))}
                      {Array.from({ length: getDaysInMonth(calMonth.month, calMonth.year) }).map((_, i) => {
                        const day = i + 1;
                        const dateObj = new Date(calMonth.year, calMonth.month, day);
                        const isToday = dateObj.toDateString() === today.toDateString();
                        const isPast = dateObj < today && !isToday;
                        const isSelected = selectedDate?.toDateString() === dateObj.toDateString();
                        return (
                          <button
                            key={day}
                            disabled={isPast}
                            onClick={() => { setSelectedDate(dateObj); setSelectedTime(null); }}
                            className={`py-2.5 text-[15px] font-bold rounded-xl transition-all ${isPast ? 'text-slate-300 cursor-not-allowed' : isSelected ? 'bg-primary text-white shadow-lg shadow-primary/40' : isToday ? 'border-2 border-primary text-primary' : 'text-slate-600 hover:bg-primary-container/30 hover:text-primary'}`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selectedDate && (
                    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-outline-variant/10">
                      <h4 className="font-extrabold text-slate-800 text-[1.1rem] font-headline mb-6">Available Time Slots</h4>
                      {availabilityError && (
                        <p role="alert" className="mb-4 text-sm text-red-600">
                          {availabilityError}{' '}
                          <button
                            type="button"
                            onClick={() => setAvailabilityRetry((retry) => retry + 1)}
                            className="font-bold underline"
                          >
                            Retry
                          </button>
                        </p>
                      )}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {TIME_SLOTS.map(slot => {
                          const isUnavailable = unavailableSlots.includes(slot);
                          const availabilityUnknown = Boolean(availabilityError);
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={availabilityLoading || availabilityUnknown || isUnavailable}
                              onClick={() => setSelectedTime(slot)}
                              className={`p-4 rounded-[1.2rem] border-2 text-center transition-all disabled:cursor-not-allowed ${isUnavailable || availabilityUnknown ? 'border-slate-200 bg-slate-100 text-slate-400' : selectedTime === slot ? 'border-primary bg-primary/5 shadow-md text-primary' : 'border-slate-100 hover:border-primary/40 bg-[#fafcfc] text-slate-700'}`}
                            >
                              <span className="block text-[16px] font-extrabold mb-1">{slot}</span>
                              <span className="text-[11px] font-bold uppercase tracking-widest opacity-60">
                                {availabilityLoading ? 'Checking' : availabilityUnknown ? 'Not checked' : isUnavailable ? 'Booked' : selectedTime === slot ? 'Selected' : 'Available'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200/60">
                    <button onClick={() => setStep(isCaretakerService ? 2 : 3)} className="flex items-center gap-2 text-slate-500 font-bold hover:text-slate-800 transition-colors">
                      <span className="material-symbols-outlined">arrow_back</span> Back
                    </button>
                    <button
                      onClick={handleBooking}
                      disabled={
                        loading ||
                        !selectedDate ||
                        !selectedTime ||
                        (!isCaretakerService && (availabilityLoading || Boolean(availabilityError)))
                      }
                      className="w-full sm:w-auto px-10 py-4 bg-primary hover:bg-primary-dim text-white font-bold text-[16px] rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl transition-all flex justify-center items-center gap-3 hover:-translate-y-0.5 active:scale-95 disabled:opacity-50"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2"><span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>Sending request...</span>
                      ) : (
                        isCaretakerService
                          ? <>Proceed to Pay ₹{computedPrice} <span className="material-symbols-outlined text-[20px]">lock</span></>
                          : <>Send Appointment Request <span className="material-symbols-outlined text-[20px]">send</span></>
                      )}
                    </button>
                  </div>
                  {bookingError && (
                    <p role="alert" className="text-sm font-medium text-red-600">{bookingError}</p>
                  )}
                </div>
              )}
            </div>
          </div>
      </div>
    </DashboardLayout>
  );
}
