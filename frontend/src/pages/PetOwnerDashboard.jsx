import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyPets, getMyBookings } from '../lib/api';
import DashboardLayout from '../components/DashboardLayout';

const SPECIES_IMAGE_MAP = {
  dog: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=600",
  cat: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=600",
  bird: "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&q=80&w=600",
  rabbit: "https://images.unsplash.com/photo-1535241749838-299277b6305f?auto=format&fit=crop&q=80&w=600",
  hamster: "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&q=80&w=600",
  fish: "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&q=80&w=600",
  reptile: "https://images.unsplash.com/photo-1474511320723-9a56873867b5?auto=format&fit=crop&q=80&w=600",
};

function getSpeciesImage(species) {
  if (!species) return "/image.png";
  return SPECIES_IMAGE_MAP[species.toLowerCase()] || "/image.png";
}

export default function PetOwnerDashboard() {
  const [pets, setPets] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("petconnect_user");
    if (!stored) { navigate('/auth'); return; }
    try {
      setUser(JSON.parse(stored));
    } catch(err) {
      console.error(err);
      navigate('/auth');
    }
  }, [navigate]);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [petsData, bookingsData] = await Promise.all([
          getMyPets(),
          getMyBookings()
        ]);
        setPets(petsData);
        setBookings(bookingsData);
      } catch(err) {
        console.error(err);
      }
    }
    loadDashboard();
  }, []);
  return (
    <DashboardLayout>
      {/* Hero Welcome Section */}
      <section className="mb-12 relative overflow-hidden bg-primary-container/20 rounded-[2rem] p-8 md:p-10 flex items-center justify-between border border-primary-container/30 m-4 md:m-8">
        <div className="z-10 max-w-lg">
          <h2 className="text-4xl md:text-5xl font-extrabold text-primary-dim tracking-tight mb-4 font-headline">Welcome back, {user?.name?.split(' ')[0] || "Friend"}!</h2>
          <p className="text-on-primary-container text-lg font-medium opacity-80 leading-relaxed">
            {bookings.length > 0 ? (
              `${bookings[0].pet?.name || 'Your pet'} has a ${bookings[0].serviceName || 'service'} upcoming. Don't forget to pack their favorite towel!`
            ) : (
              "Ready for another great day with your furry best friends? Let's get started!"
            )}
          </p>
        </div>
        <div className="hidden lg:block relative w-64 h-64">
          <img
            className="rounded-[2rem] object-cover w-full h-full shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500"
            src={pets.length > 0 ? (pets[0].imageUrl || getSpeciesImage(pets[0].species)) : "/image.png"}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = pets.length > 0 ? getSpeciesImage(pets[0].species) : "/image.png";
            }}
            alt="Pet"
          />
          <div className="absolute -bottom-4 -left-4 bg-white/90 backdrop-blur border border-white/20 p-4 rounded-xl shadow-lg flex items-center space-x-3 animate-bounce shadow-primary/10">
            <span className="material-symbols-outlined text-primary" style={{fontVariationSettings: "'FILL' 1"}}>favorite</span>
            <span className="text-sm font-bold text-slate-800">{pets.length > 0 ? `${pets[0].name} is 100% Healthy!` : "Pets are happy!"}</span>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-container blur-3xl opacity-20 -z-10 rounded-full translate-x-1/2 -translate-y-1/2"></div>
      </section>

      {/* Grid Layout */}
      <div className="grid grid-cols-12 gap-8 px-4 md:px-8">
        {/* Left Column: Pet Cards & Quick Actions */}
        <div className="col-span-12 lg:col-span-8 space-y-10">
          
          {/* Quick Actions Bento */}
          <div>
            <div className="flex justify-between items-end mb-6">
              <h3 className="text-2xl font-bold tracking-tight font-headline">Quick Actions</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link to="/book" className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 shadow-slate-200/50 transition-all duration-300 group text-left border border-outline-variant/10 cursor-pointer block">
                <div className="w-14 h-14 rounded-2xl bg-primary-container flex items-center justify-center mb-5 text-on-primary-container group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined">calendar_add_on</span>
                </div>
                <h4 className="font-bold text-on-surface text-lg mb-1">Book New Service</h4>
                <p className="text-sm text-slate-500">Vets, Grooming, Walking</p>
              </Link>
              <Link to="/emergency" className="bg-error-container/10 p-6 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 shadow-error-container/20 transition-all duration-300 group text-left border border-error-container/20 cursor-pointer block">
                <div className="w-14 h-14 rounded-2xl bg-error-container flex items-center justify-center mb-5 text-on-error-container group-hover:scale-110 transition-transform shadow-sm shadow-error-container/40">
                  <span className="material-symbols-outlined">emergency</span>
                </div>
                <h4 className="font-bold text-on-surface text-lg mb-1">Emergency SOS</h4>
                <p className="text-sm text-slate-500">24/7 Virtual Support</p>
              </Link>
              <Link to="/community" className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 shadow-slate-200/50 transition-all duration-300 group text-left border border-outline-variant/10 cursor-pointer block">
                <div className="w-14 h-14 rounded-2xl bg-tertiary-container flex items-center justify-center mb-5 text-on-tertiary-container group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined">forum</span>
                </div>
                <h4 className="font-bold text-on-surface text-lg mb-1">Community Chat</h4>
                <p className="text-sm text-slate-500">Connect with Pet Parents</p>
              </Link>
            </div>
          </div>

          {/* Pet Profiles Cards */}
          <div>
            <div className="flex justify-between items-end mb-6">
              <h3 className="text-2xl font-bold tracking-tight font-headline">Your Pets</h3>
              <button className="text-primary text-sm font-bold flex items-center space-x-1 hover:text-primary-dim transition-colors group">
                <Link to="/pet-profile">Manage All</Link>
                <span className="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">chevron_right</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pets.length === 0 ? (
                 <div className="bg-white p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm border border-outline-variant/10 min-h-[250px]">
                    <span className="material-symbols-outlined text-4xl text-slate-300 mb-2">pets</span>
                    <h4 className="text-lg font-bold text-slate-700">No Pets Found</h4>
                    <p className="text-sm text-slate-500 mb-4">Add your furry friends here</p>
                    <Link to="/pet-profile" className="px-5 py-2 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim">Add Pet</Link>
                 </div>
              ) : (
                pets.map(pet => (
                  <div key={pet._id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-outline-variant/10 group">
                    <div className="h-48 relative overflow-hidden">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        src={pet.imageUrl || getSpeciesImage(pet.species)}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = getSpeciesImage(pet.species);
                        }}
                        alt={pet.name}
                      />
                      <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur rounded-full text-[10px] font-bold text-primary flex items-center space-x-1.5 shadow-sm">
                        <span className="w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(0,107,100,0.8)]"></span>
                        <span className="tracking-widest">ACTIVE</span>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-2xl font-bold text-on-surface font-headline mb-1">{pet.name}</h4>
                          <p className="text-sm text-slate-500 font-medium">{pet.breed} • {pet.age} {pet.age === 1 ? 'year' : 'years'}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-slate-500 hover:text-primary hover:bg-primary-container/30 cursor-pointer transition-colors">
                          <span className="material-symbols-outlined">more_vert</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 mb-6">
                        <span className="px-3 py-1 bg-primary-container/40 text-on-primary-container text-[11px] font-bold rounded-full tracking-wide uppercase">{pet.healthStatus}</span>
                        <span className="px-3 py-1 bg-secondary-container/40 text-on-secondary-container text-[11px] font-bold rounded-full tracking-wide">VACCINATED</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Link to="/pet-profile" className="flex items-center justify-center space-x-2 py-3.5 px-4 bg-surface-container hover:bg-primary-container hover:text-on-primary-container transition-colors rounded-xl text-xs font-bold border border-transparent hover:border-primary/20">
                          <span className="material-symbols-outlined text-lg">medical_services</span>
                          <span>Records</span>
                        </Link>
                        <Link to="/book" className="flex items-center justify-center space-x-2 py-3.5 px-4 bg-primary text-white rounded-xl text-xs font-bold hover:bg-primary-dim transition-all shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5">
                          <span className="material-symbols-outlined text-lg">event_available</span>
                          <span>Book</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Bookings & Activity */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
          
          {/* Upcoming Bookings */}
          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-outline-variant/10">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold font-headline">Upcoming Bookings</h3>
              <Link to="/my-bookings" className="text-primary text-sm font-bold hover:text-primary-dim transition-colors">View All</Link>
            </div>
            
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="text-slate-500 font-medium text-center py-6 flex flex-col items-center">
                  <span className="material-symbols-outlined text-3xl mb-2 opacity-50">event_busy</span>
                  <p>No upcoming bookings. <Link to="/book" className="text-primary hover:underline">Book one now!</Link></p>
                </div>
              ) : (
                bookings.map(bk => (
                  <div key={bk._id} className="flex items-start space-x-4 p-4 rounded-2xl bg-surface-container-low transition-colors hover:bg-[#ebf4f3] group cursor-pointer border border-transparent hover:border-primary/10">
                    <div className="flex-shrink-0 w-14 h-14 bg-white rounded-xl flex flex-col items-center justify-center text-primary font-bold shadow-sm border border-primary/5">
                      <span className="text-[11px] leading-none uppercase tracking-wide">
                        {new Date(bk.date).toLocaleString('default', { month: 'short' })}
                      </span>
                      <span className="text-xl leading-tight">{new Date(bk.date).getDate()}</span>
                    </div>
                    <div className="flex-1 min-w-0 py-1">
                      <p className="text-[15px] font-bold text-slate-800 truncate mb-1">{bk.serviceName}</p>
                      <p className="text-xs text-slate-500 font-medium truncate">{bk.pet?.name || "Your Pet"} • {bk.provider?.name || "PetConnect Partner"}</p>
                      <div className="flex items-center mt-2.5 space-x-1.5 opacity-80">
                        <span className="material-symbols-outlined text-[14px] text-primary">schedule</span>
                        <span className="text-[11px] font-bold text-slate-600">{bk.timeSlot}</span>
                      </div>
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 p-2 text-primary hover:bg-primary-container/50 rounded-full transition-all">
                      <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                    </button>
                  </div>
                ))
              )}
            </div>
            
            <Link to="/book" className="w-full mt-8 py-3.5 flex justify-center bg-surface-container rounded-xl text-sm font-bold text-slate-600 hover:bg-primary-container hover:text-primary-dim transition-all">
              Browse More Services
            </Link>
          </div>

          {/* Health Monitoring Mini-Card */}
          <div className="bg-primary p-8 rounded-[2rem] text-white relative overflow-hidden shadow-xl shadow-primary/20">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center space-x-2">
                   <span className="material-symbols-outlined">analytics</span>
                   <h3 className="text-base font-bold tracking-tight font-headline">Smart Monitoring</h3>
                </div>
                <span className="w-2 h-2 bg-[#7cfaed] rounded-full animate-ping"></span>
              </div>
              
              <p className="text-sm font-medium text-primary-container mb-8 leading-relaxed">Connected collars show {pets.length > 0 ? pets[0].name : "your pet"}'s activity is up 15% this week. Great job!</p>
              
              <div className="flex items-center justify-between">
                 <div className="flex -space-x-3">
                   <div className="w-10 h-10 rounded-full border-2 border-primary overflow-hidden bg-white hover:-translate-y-1 transition-transform cursor-pointer">
                      <img
                        className="w-full h-full object-cover"
                        src={pets.length > 0 ? (pets[0].imageUrl || getSpeciesImage(pets[0].species)) : "/image.png"}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = pets.length > 0 ? getSpeciesImage(pets[0].species) : "/image.png";
                        }}
                        alt="Stat"
                      />
                   </div>
                   <div className="w-10 h-10 rounded-full border-2 border-primary bg-primary-dim flex items-center justify-center text-xs font-bold hover:-translate-y-1 transition-transform cursor-pointer shadow-sm">+3</div>
                 </div>
                 <button className="text-xs font-bold py-2.5 px-5 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full transition-colors border border-white/10">Open Analytics</button>
              </div>
            </div>
            
            {/* Abstract Graphic Background */}
            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white rounded-full opacity-5 blur-2xl"></div>
            <div className="absolute -left-10 -top-10 w-32 h-32 bg-[#7cfaed] rounded-full opacity-10 blur-xl"></div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
