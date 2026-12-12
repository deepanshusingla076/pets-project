import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyBookings, updateBookingStatus } from '../lib/api';
import DashboardLayout from '../components/DashboardLayout';
import CaretakerPetDetailModal from '../components/CaretakerPetDetailModal';

export default function CaretakerDashboard() {
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const navigate = useNavigate();

  const today = new Date();
  const greeting = today.getHours() < 12 ? "Good morning" : today.getHours() < 18 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    const stored = localStorage.getItem("petconnect_user");
    if (!stored) { navigate('/auth'); return; }
    setUser(JSON.parse(stored));
    loadBookings();
  }, [navigate]);

  const loadBookings = () => {
    setLoading(true);
    getMyBookings()
      .then(data => setAppointments(data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const openRequests = appointments.filter(a => !a.provider && a.status === 'PENDING');
  const myBookings = appointments.filter(a => a.provider);
  const todayMy = myBookings.filter(a => new Date(a.date).toDateString() === today.toDateString());

  const handleComplete = async (id) => {
    try {
      await updateBookingStatus(id, 'COMPLETED');
      loadBookings();
    } catch (err) { console.error(err); }
  };

  const statusBadge = (status) => ({
    PENDING: 'bg-amber-100 text-amber-700',
    CONFIRMED: 'bg-green-100 text-green-700',
    CANCELLED: 'bg-red-100 text-red-700',
    COMPLETED: 'bg-primary-container/40 text-primary',
  }[status] || 'bg-slate-100 text-slate-600');

  const RequestCard = ({ apt }) => (
    <div
      role="button"
      tabIndex={0}
      onClick={() => setSelectedAppointment(apt)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedAppointment(apt); } }}
      className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-amber-200/60 hover:shadow-md hover:border-primary/30 transition-all cursor-pointer"
    >
      <div className="flex gap-4 mb-3">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 overflow-hidden">
          {apt.pet?.imageUrl && apt.pet.imageUrl !== '/image.png' ? (
            <img src={apt.pet.imageUrl} alt={apt.pet.name} className="w-full h-full object-cover" />
          ) : (
            <span className="material-symbols-outlined text-[28px]">pets</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-[16px] text-slate-800">{apt.pet?.name || 'Unknown Pet'}</h4>
          <p className="text-[13px] text-slate-500">{apt.pet?.breed || apt.pet?.species || 'Pet'}{apt.pet?.age ? ` · ${apt.pet.age} yrs` : ''}</p>
          <p className="text-[13px] font-medium text-primary mt-1">{apt.serviceName}</p>
        </div>
        <p className="text-xl font-black text-primary shrink-0">${apt.price || 0}</p>
      </div>
      <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg mb-3">
        <span className="material-symbols-outlined text-[14px] text-primary">calendar_today</span>
        <span className="text-[12px] font-bold text-slate-600">{new Date(apt.date).toDateString()} · {apt.timeSlot}</span>
      </div>
      {apt.owner && (
        <p className="text-[12px] text-slate-500 mb-3">
          <span className="material-symbols-outlined text-[14px] align-middle mr-1">person</span>
          {apt.owner.name}{apt.owner.phone ? ` · ${apt.owner.phone}` : ''}
        </p>
      )}
      <p className="text-[11px] text-primary font-bold flex items-center gap-1">
        <span className="material-symbols-outlined text-[14px]">visibility</span>
        Tap to view pet details & accept
      </p>
    </div>
  );

  return (
    <DashboardLayout>
      <main className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 font-headline">{greeting}, {user?.name?.split(' ')[0] || '...'} 👋</h1>
            <p className="text-slate-500 mt-1 font-medium">
              {loading
                ? 'Loading...'
                : `${openRequests.length} new request${openRequests.length !== 1 ? 's' : ''} · ${myBookings.length} active booking${myBookings.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <div className="bg-white border border-slate-100 shadow-sm px-5 py-2.5 rounded-xl flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_today</span>
            <span className="text-sm font-bold text-slate-700">{today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </div>
        </div>

        {user?.bio && (
          <div className="bg-primary-container/20 border border-primary/10 p-5 md:p-6 rounded-[1.5rem] flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-md shrink-0">
              {(user?.name || "?").charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800">{user?.name}</p>
              <p className="text-slate-600 text-sm font-medium">Caretaker{user?.yearsExperience > 0 ? ` · ${user.yearsExperience} years experience` : ''}</p>
              {user?.bio && <p className="text-slate-500 text-sm mt-1 italic">"{user.bio}"</p>}
            </div>
            <Link to="/settings" className="px-4 py-2 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary-dim transition-all shrink-0">Edit Profile</Link>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8">
          {/* Open service requests */}
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-800 font-headline">Service Requests</h2>
              {openRequests.length > 0 && (
                <span className="bg-amber-100 text-amber-800 text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider">{openRequests.length} new</span>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
            ) : openRequests.length === 0 ? (
              <div className="bg-white p-8 rounded-[1.5rem] text-center border border-outline-variant/10 shadow-sm">
                <span className="material-symbols-outlined text-[48px] text-slate-200 block mb-2">inbox</span>
                <p className="text-slate-400 font-medium">No new requests right now.</p>
                <p className="text-slate-400 text-sm mt-1">When owners book dog walking, grooming, or home care, requests appear here.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[32rem] overflow-y-auto pr-1">
                {openRequests.map(apt => (
                  <RequestCard key={apt._id} apt={apt} />
                ))}
              </div>
            )}
          </section>

          {/* My accepted bookings */}
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-800 font-headline">My Bookings</h2>
              <span className="text-sm text-slate-400 font-medium">{myBookings.length} total</span>
            </div>

            {todayMy.length > 0 && (
              <div className="bg-primary-container/15 border border-primary/10 rounded-2xl p-4">
                <p className="text-[12px] font-black text-primary uppercase tracking-widest mb-2">Today</p>
                <div className="space-y-2">
                  {todayMy.map(apt => (
                    <button
                      key={apt._id}
                      type="button"
                      onClick={() => setSelectedAppointment(apt)}
                      className="w-full text-left flex items-center gap-3 p-3 bg-white rounded-xl hover:shadow-sm transition-all"
                    >
                      <span className="material-symbols-outlined text-primary">pets</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[14px] text-slate-800 truncate">{apt.pet?.name} — {apt.serviceName}</p>
                        <p className="text-[12px] text-slate-400">{apt.timeSlot}</p>
                      </div>
                      <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase ${statusBadge(apt.status)}`}>{apt.status}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading ? (
              <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
            ) : myBookings.length === 0 ? (
              <div className="bg-white p-8 rounded-[1.5rem] text-center border border-outline-variant/10 shadow-sm">
                <span className="material-symbols-outlined text-[48px] text-slate-200 block mb-2">calendar_month</span>
                <p className="text-slate-400 font-medium">No accepted bookings yet.</p>
                <p className="text-sm text-slate-400 mt-1">Accept a service request to get started!</p>
              </div>
            ) : (
              <div className="bg-white rounded-[1.5rem] shadow-sm border border-outline-variant/10 overflow-hidden">
                <div className="space-y-1 max-h-[28rem] overflow-y-auto p-2">
                  {myBookings.map(apt => (
                    <div
                      key={apt._id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedAppointment(apt)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedAppointment(apt); } }}
                      className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-xl bg-primary-container/30 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[20px] text-primary">pets</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[14px] text-slate-800 truncate">{apt.pet?.name} — {apt.serviceName}</p>
                        <p className="text-[12px] text-slate-400">{new Date(apt.date).toLocaleDateString()} · {apt.timeSlot}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest ${statusBadge(apt.status)}`}>{apt.status}</span>
                        {apt.status === 'CONFIRMED' && (
                          <button type="button" onClick={() => handleComplete(apt._id)} className="text-[10px] font-black px-2 py-1 bg-slate-900 text-white rounded-full uppercase hover:bg-primary transition-all">Done</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 pt-2">
              <Link to="/settings" className="flex flex-col items-start p-5 bg-primary-container/20 rounded-2xl border border-primary/10 hover:bg-primary-container/30 transition-all group">
                <span className="material-symbols-outlined text-primary text-[28px] mb-2 group-hover:scale-110 transition-transform">manage_accounts</span>
                <p className="font-bold text-slate-800">Update Profile</p>
                <p className="text-sm text-slate-500">Set your rates & services</p>
              </Link>
              <Link to="/community" className="flex flex-col items-start p-5 bg-secondary-container/20 rounded-2xl border border-secondary/10 hover:bg-secondary-container/30 transition-all group">
                <span className="material-symbols-outlined text-secondary text-[28px] mb-2 group-hover:scale-110 transition-transform">forum</span>
                <p className="font-bold text-slate-800">Community</p>
                <p className="text-sm text-slate-500">Chat with pet owners</p>
              </Link>
            </div>
          </section>
        </div>
      </main>

      {selectedAppointment && (
        <CaretakerPetDetailModal
          appointment={selectedAppointment}
          onClose={() => setSelectedAppointment(null)}
          onAccepted={loadBookings}
        />
      )}
    </DashboardLayout>
  );
}
