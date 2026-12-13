import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyBookings, updateBookingStatus } from '../lib/api';
import DashboardLayout from '../components/DashboardLayout';
import VetPetDetailModal from '../components/VetPetDetailModal';

export default function VetDashboard() {
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [statusError, setStatusError] = useState('');
  const navigate = useNavigate();

  const today = new Date();
  const greeting = today.getHours() < 12 ? "Good morning" : today.getHours() < 18 ? "Good afternoon" : "Good evening";

  const loadBookings = useCallback((showLoading = false) => {
    if (showLoading) setLoading(true);
    getMyBookings()
      .then(data => setAppointments(data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("petconnect_user");
    if (!stored) { navigate('/auth'); return; }
    setUser(JSON.parse(stored));
    loadBookings(true);
    const refresh = window.setInterval(loadBookings, 10000);
    return () => window.clearInterval(refresh);
  }, [loadBookings, navigate]);

  const todayApts = appointments.filter(a => new Date(a.date).toDateString() === today.toDateString());
  const pendingRequests = appointments.filter(a => a.status === 'PENDING');

  const handleStatus = async (id, status) => {
    setStatusError('');
    try {
      await updateBookingStatus(id, status);
      setSelectedAppointment(null);
      loadBookings();
    } catch (err) {
      console.error(err);
      setStatusError(err.message || 'Could not update this appointment request.');
    }
  };

  const statusBadge = (status) => ({
    PENDING: 'bg-amber-100 text-amber-700',
    APPROVED: 'bg-blue-100 text-blue-700',
    CONFIRMED: 'bg-green-100 text-green-700',
    CANCELLED: 'bg-red-100 text-red-700',
    REJECTED: 'bg-red-100 text-red-700',
    COMPLETED: 'bg-primary-container/40 text-primary',
  }[status] || 'bg-slate-100 text-slate-600');

  const BookingCard = ({ apt, showActions = false }) => (
    <div
      role="button"
      tabIndex={0}
      onClick={() => setSelectedAppointment(apt)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedAppointment(apt); } }}
      className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-outline-variant/10 hover:shadow-md hover:border-primary/20 transition-all cursor-pointer"
    >
      <div className="flex gap-4 mb-4">
        <div className="w-16 h-16 rounded-2xl bg-primary-container/40 flex items-center justify-center text-primary shrink-0">
          <span className="material-symbols-outlined text-[28px]">pets</span>
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-[16px] text-slate-800">{apt.pet?.name || 'Unknown Pet'}</h4>
          <p className="text-[13px] text-slate-500">{apt.pet?.breed || apt.pet?.species || 'Pet'}</p>
          <p className="text-[13px] font-medium text-slate-600 mt-1">{apt.serviceName}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xl font-black text-primary">${apt.price || 0}</p>
          <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest block mt-1 ${statusBadge(apt.status)}`}>{apt.status}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg mb-4">
        <span className="material-symbols-outlined text-[14px] text-primary">calendar_today</span>
        <span className="text-[12px] font-bold text-slate-600">{new Date(apt.date).toDateString()} • {apt.timeSlot}</span>
      </div>
      {apt.owner && (
        <div className="flex items-center gap-2 mb-4">
          <span className="material-symbols-outlined text-[14px] text-slate-400">person</span>
          <span className="text-[12px] text-slate-500">Owner: {apt.owner.name}</span>
          {apt.owner.phone && <span className="text-[12px] text-slate-400">· {apt.owner.phone}</span>}
        </div>
      )}
      <p className="text-[11px] text-primary font-bold mb-3 flex items-center gap-1">
        <span className="material-symbols-outlined text-[14px]">visibility</span>
        Tap to view pet profile & medical records
      </p>
      {showActions && apt.status === 'PENDING' && (
        <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => handleStatus(apt._id, 'APPROVED')} className="flex-1 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary-dim transition-all shadow-md shadow-primary/20 active:scale-95">Approve Request</button>
          <button type="button" onClick={() => handleStatus(apt._id, 'REJECTED')} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-red-50 hover:text-error transition-all">Decline</button>
        </div>
      )}
    </div>
  );

  return (
    <DashboardLayout>
      <main className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 font-headline">{greeting}, Dr. {user?.name?.split(' ')[0] || '...'} 👋</h1>
            <p className="text-slate-500 mt-1 font-medium">
              {loading ? 'Loading your schedule...' : `${pendingRequests.length} request${pendingRequests.length !== 1 ? 's' : ''} awaiting approval · ${todayApts.length} booking${todayApts.length !== 1 ? 's' : ''} today`}
            </p>
          </div>
          <div className="flex gap-3">
            <div className="bg-white border border-slate-100 shadow-sm px-5 py-2.5 rounded-xl flex items-center gap-2">
              <span className="material-symbols-outlined text-primary" style={{fontVariationSettings: "'FILL' 1"}}>calendar_today</span>
              <span className="text-sm font-bold text-slate-700">{today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </div>
            <Link to="/settings" className="bg-white border border-slate-100 shadow-sm px-4 py-2.5 rounded-xl flex items-center gap-2 hover:border-primary/30 transition-colors">
              <span className="material-symbols-outlined text-slate-500" style={{fontVariationSettings: "'FILL' 1"}}>person</span>
            </Link>
          </div>
        </div>

        {user?.bio && (
          <div className="bg-primary-container/20 border border-primary/10 p-5 md:p-6 rounded-[1.5rem] flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-md shrink-0">
              {(user?.name || "?").charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800 text-[15px]">Dr. {user?.name}</p>
              {user?.specialization && <p className="text-slate-600 text-sm font-medium">{user.specialization}</p>}
              {user?.bio && <p className="text-slate-500 text-sm mt-1 italic">"{user.bio}"</p>}
            </div>
            <Link to="/settings" className="px-4 py-2 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary-dim transition-all shrink-0">
              Edit Profile
            </Link>
          </div>
        )}

        {statusError && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            {statusError}
          </p>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8">
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-800 font-headline">Today's Bookings</h2>
              {todayApts.length > 0 && (
                <span className="bg-primary-container text-on-primary-container text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider">{todayApts.length} today</span>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
            ) : todayApts.length === 0 ? (
              <div className="bg-white p-8 rounded-[1.5rem] text-center border border-outline-variant/10 shadow-sm">
                <span className="material-symbols-outlined text-[48px] text-slate-200 block mb-2">calendar_today</span>
                <p className="text-slate-400 font-medium">No bookings scheduled for today.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[32rem] overflow-y-auto pr-1">
                {todayApts.map(apt => (
                  <BookingCard key={apt._id} apt={apt} showActions />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-800 font-headline">Appointment Requests & Bookings</h2>
              <span className="text-sm text-slate-400 font-medium">{appointments.length} total</span>
            </div>

            {loading ? (
              <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
            ) : appointments.length === 0 ? (
              <div className="bg-white p-8 rounded-[1.5rem] text-center border border-outline-variant/10 shadow-sm">
                <span className="material-symbols-outlined text-[48px] text-slate-200 block mb-2">event_available</span>
                <p className="text-slate-400 font-medium">No bookings yet. Pet owners can book vet services from the app.</p>
              </div>
            ) : (
              <div className="bg-white rounded-[1.5rem] shadow-sm border border-outline-variant/10 overflow-hidden">
                <div className="space-y-1 max-h-[32rem] overflow-y-auto p-2">
                  {appointments.map(apt => (
                    <div
                      key={apt._id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedAppointment(apt)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedAppointment(apt); } }}
                      className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-primary/20 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-xl bg-primary-container/30 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[20px] text-primary">pets</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[14px] text-slate-800 truncate">{apt.pet?.name || 'Unknown'} — {apt.serviceName}</p>
                        <p className="text-[12px] text-slate-400">{new Date(apt.date).toLocaleDateString()} · {apt.timeSlot}</p>
                        {apt.owner && <p className="text-[11px] text-slate-400 mt-0.5">{apt.owner.name}</p>}
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest ${statusBadge(apt.status)}`}>{apt.status}</span>
                        {apt.status === 'PENDING' && (
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => handleStatus(apt._id, 'APPROVED')} className="px-2.5 py-1 bg-primary text-white rounded-lg text-[10px] font-bold hover:bg-primary-dim transition-all">Approve</button>
                            <button type="button" onClick={() => handleStatus(apt._id, 'REJECTED')} className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold hover:bg-red-50 hover:text-error transition-all">Decline</button>
                          </div>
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
                <p className="text-sm text-slate-500">Edit your rates & specialization</p>
              </Link>
              <Link to="/community" className="flex flex-col items-start p-5 bg-secondary-container/20 rounded-2xl border border-secondary/10 hover:bg-secondary-container/30 transition-all group">
                <span className="material-symbols-outlined text-secondary text-[28px] mb-2 group-hover:scale-110 transition-transform">forum</span>
                <p className="font-bold text-slate-800">Community</p>
                <p className="text-sm text-slate-500">Connect with pet owners</p>
              </Link>
            </div>
          </section>
        </div>
      </main>

      {selectedAppointment && (
        <VetPetDetailModal
          appointment={selectedAppointment}
          onClose={() => setSelectedAppointment(null)}
          onStatusChange={handleStatus}
        />
      )}
    </DashboardLayout>
  );
}
