import React, { useEffect, useState } from 'react';
import { getBookingPetProfile, acceptBooking } from '../lib/api';

const statusBadge = (status) => ({
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  COMPLETED: 'bg-primary-container/40 text-primary',
}[status] || 'bg-slate-100 text-slate-600');

const healthColors = {
  HEALTHY: 'bg-green-100 text-green-700',
  'NEEDS CHECKUP': 'bg-amber-100 text-amber-700',
  SICK: 'bg-red-100 text-red-700',
  RESTING: 'bg-blue-100 text-blue-700',
};

export default function CaretakerPetDetailModal({ appointment, onClose, onAccepted }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [accepting, setAccepting] = useState(false);

  const isOpenRequest = !appointment?.provider && appointment?.status === 'PENDING';

  useEffect(() => {
    if (!appointment?._id) return;
    setLoading(true);
    setError(null);
    getBookingPetProfile(appointment._id)
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load pet details'))
      .finally(() => setLoading(false));
  }, [appointment?._id]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleAccept = async () => {
    setAccepting(true);
    try {
      await acceptBooking(appointment._id);
      onAccepted?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not accept this request');
    } finally {
      setAccepting(false);
    }
  };

  if (!appointment) return null;

  const pet = data?.pet;
  const owner = data?.owner;
  const booking = data?.booking || appointment;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white rounded-[1.5rem] sm:rounded-[2rem] w-full max-w-lg max-h-[calc(100dvh-1.5rem)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 p-4 sm:p-6 border-b border-slate-100 shrink-0">
          <div className="flex gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-primary-container/40 flex items-center justify-center shrink-0 overflow-hidden">
              {pet?.imageUrl && pet.imageUrl !== '/image.png' ? (
                <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
              ) : (
                <span className="material-symbols-outlined text-[28px] text-primary">pets</span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold text-slate-800 font-headline truncate">
                {loading ? 'Loading...' : pet?.name || 'Pet Details'}
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                {booking.serviceName} · {new Date(booking.date).toLocaleDateString()} · {booking.timeSlot}
              </p>
              <span className={`inline-block mt-2 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest ${statusBadge(booking.status)}`}>
                {isOpenRequest ? 'New Request' : booking.status}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 shrink-0"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-slate-600">close</span>
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
          {loading && (
            <div className="flex justify-center py-12">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {error && (
            <p className="text-center text-red-600 font-medium py-8">{error}</p>
          )}

          {!loading && !error && pet && (
            <>
              <section className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-100">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">About the Pet</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Species', value: pet.species },
                    { label: 'Breed', value: pet.breed || '—' },
                    { label: 'Age', value: pet.age ? `${pet.age} yrs` : '—' },
                    { label: 'Weight', value: pet.weight ? `${pet.weight} kg` : '—' },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
                      <p className="font-bold text-slate-800 text-[14px] mt-0.5">{item.value}</p>
                    </div>
                  ))}
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Health</p>
                    <span className={`inline-block mt-1 text-[11px] font-bold px-2 py-1 rounded-full ${healthColors[pet.healthStatus] || 'bg-slate-100 text-slate-600'}`}>
                      {pet.healthStatus || '—'}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vaccination</p>
                    <p className="font-bold text-slate-800 text-[14px] mt-0.5">{pet.vaccinationStatus || '—'}</p>
                  </div>
                </div>
                {pet.dietaryPreferences && (
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Diet</p>
                    <p className="text-[14px] text-slate-700">{pet.dietaryPreferences}</p>
                  </div>
                )}
                {pet.notes && (
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Owner Notes</p>
                    <p className="text-[14px] text-slate-600 italic">{pet.notes}</p>
                  </div>
                )}
              </section>

              {owner && (
                <section className="rounded-2xl p-5 border border-slate-100">
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-3">Owner Contact</h3>
                  <p className="font-bold text-slate-800">{owner.name}</p>
                  {owner.phone && <p className="text-[13px] text-slate-500 mt-1">{owner.phone}</p>}
                  {owner.email && <p className="text-[13px] text-slate-500">{owner.email}</p>}
                </section>
              )}

              <p className="text-[12px] text-slate-400 text-center">
                Medical records are private and not shared with caretakers.
              </p>
            </>
          )}
        </div>

        {isOpenRequest && !loading && (
          <div className="p-6 border-t border-slate-100 shrink-0 bg-slate-50/50">
            <button
              type="button"
              onClick={handleAccept}
              disabled={accepting}
              className="w-full py-3.5 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary-dim transition-all shadow-md shadow-primary/20 disabled:opacity-60"
            >
              {accepting ? 'Accepting...' : "I'm OK with this pet — Accept Booking"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
