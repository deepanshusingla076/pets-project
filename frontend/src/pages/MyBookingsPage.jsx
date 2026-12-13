import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getMyBookings } from '../lib/api';
import DashboardLayout from '../components/DashboardLayout';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const getStatusChipClasses = (status) => {
    if (status === 'CONFIRMED') return 'bg-green-100 text-green-700';
    if (status === 'APPROVED') return 'bg-blue-100 text-blue-700';
    if (status === 'PENDING') return 'bg-amber-100 text-amber-700';
    if (status === 'CANCELLED') return 'bg-red-100 text-red-700';
    if (status === 'REJECTED') return 'bg-red-100 text-red-700';
    return 'bg-slate-100 text-slate-500';
  };

  const payForBooking = (booking) => {
    navigate('/payment', {
      state: {
        bookingData: {
          existingBookingId: booking._id,
          petId: booking.pet?._id,
          petName: booking.pet?.name,
          providerId: booking.provider?._id,
          providerName: booking.provider?.name,
          providerRole: booking.providerRole,
          serviceName: booking.serviceName,
          date: booking.date,
          timeSlot: booking.timeSlot,
          price: booking.price,
          durationMinutes: booking.durationMinutes,
        },
      },
    });
  };

  const loadBookings = useCallback(async () => {
    try {
      const bookingsData = await getMyBookings();
      setBookings(bookingsData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("petconnect_user");
    if (!stored) {
      navigate('/auth');
      return;
    }

    loadBookings();
    const refresh = window.setInterval(loadBookings, 10000);
    return () => window.clearInterval(refresh);
  }, [loadBookings, navigate]);

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 font-headline mb-2">My Bookings</h1>
          <p className="text-slate-500 font-medium">View all your upcoming and past service appointments.</p>
        </div>

        {location.state?.requestSent && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800" role="status">
            Appointment request sent to Dr. {location.state.providerName}. You can pay after the doctor approves it.
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-[2rem] p-12 text-center border border-outline-variant/10 shadow-sm">
            <span className="material-symbols-outlined text-[64px] text-slate-200 block mb-4">event_busy</span>
            <h3 className="text-xl font-bold text-slate-700 mb-2">No Bookings Found</h3>
            <p className="text-slate-400 mb-6 max-w-md mx-auto">You haven't booked any services yet. Discover top-rated veterinarians and caretakers to get started.</p>
            <Link to="/book" className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim transition-all">Book a Service</Link>
          </div>
        ) : (
          <div className="bg-white rounded-[2rem] shadow-sm border border-outline-variant/10 overflow-hidden">
            <div className="hidden md:grid grid-cols-12 gap-4 px-8 py-5 border-b border-slate-100 bg-slate-50 text-[11px] font-black uppercase tracking-widest text-slate-400">
              <div className="col-span-3">Date & Time</div>
              <div className="col-span-3">Service</div>
              <div className="col-span-3">Provider</div>
              <div className="col-span-2">Pet</div>
              <div className="col-span-1 text-right">Status</div>
            </div>
            
            <div className="divide-y divide-slate-100">
              {bookings.map(bk => (
                <div 
                  key={bk._id} 
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 md:px-8 py-6 items-center hover:bg-slate-50 transition-colors"
                >
                  <div className="md:hidden flex justify-between items-center mb-2">
                     <span className="text-xs font-black uppercase tracking-widest text-slate-400">Date & Time</span>
                     <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${getStatusChipClasses(bk.status)}`}>{bk.status}</span>
                  </div>
                  
                  <div className="col-span-12 md:col-span-3 flex items-center gap-4">
                    <div className="w-14 h-14 bg-primary-container/20 border border-primary/10 rounded-xl flex flex-col items-center justify-center text-primary font-bold shrink-0">
                      <span className="text-[11px] leading-none uppercase">{new Date(bk.date).toLocaleString('default', { month: 'short' })}</span>
                      <span className="text-xl leading-tight">{new Date(bk.date).getDate()}</span>
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{new Date(bk.date).getFullYear()}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">schedule</span> {bk.timeSlot}</p>
                    </div>
                  </div>
                  
                  <div className="col-span-12 md:col-span-3">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400 md:hidden mb-1">Service</p>
                    <p className="font-bold text-slate-800 text-[15px]">{bk.serviceName}</p>
                    <p className="text-xs text-slate-500">{bk.durationMinutes ? `${bk.durationMinutes} minutes` : 'Service'} • ₹{bk.price}</p>
                  </div>
                  
                  <div className="col-span-12 md:col-span-3 flex items-center gap-3">
                     <p className="text-xs font-black uppercase tracking-widest text-slate-400 md:hidden block w-full">Provider</p>
                     {bk.provider?.profileImage ? (
                       <img src={bk.provider.profileImage} alt="provider" className="w-8 h-8 rounded-full object-cover shrink-0" />
                     ) : (
                       <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 text-xs font-bold shrink-0">
                         {bk.provider?.name?.charAt(0).toUpperCase() || 'P'}
                       </div>
                     )}
                    <div>
                      <p className="font-bold text-slate-800 text-sm truncate">{bk.provider?.name || (bk.status === 'PENDING' ? 'Awaiting caretaker' : 'PetConnect Partner')}</p>
                      <p className="text-xs text-slate-500">
                        {bk.status === 'PENDING' && bk.providerRole === 'vet'
                          ? 'Awaiting doctor approval'
                          : bk.status === 'APPROVED'
                            ? 'Doctor approved · payment required'
                            : bk.status === 'REJECTED'
                              ? 'Doctor declined this request'
                          : bk.provider?.role || (bk.status === 'PENDING' ? 'Request sent' : 'Provider')}
                      </p>
                    </div>
                  </div>
                  
                  <div className="col-span-12 md:col-span-2 flex items-center gap-3">
                     <p className="text-xs font-black uppercase tracking-widest text-slate-400 md:hidden block w-full">Pet</p>
                     <div className="w-8 h-8 rounded-full bg-primary-container/30 flex items-center justify-center text-primary shrink-0">
                       <span className="material-symbols-outlined text-[16px]">pets</span>
                     </div>
                    <p className="font-bold text-slate-800 text-sm truncate">{bk.pet?.name || "Your Pet"}</p>
                  </div>

                  <div className="col-span-12 md:col-span-1 text-right hidden md:block">
                    <span className={`px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider ${getStatusChipClasses(bk.status)}`}>
                      {bk.status}
                    </span>
                  </div>
                  {bk.status === 'APPROVED' && bk.providerRole === 'vet' && (
                    <div className="col-span-12 flex justify-end">
                      <button
                        type="button"
                        onClick={() => payForBooking(bk)}
                        className="px-5 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary-dim transition-all"
                      >
                        Pay and Confirm Appointment · ₹{bk.price}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
