import React, { useEffect, useState } from 'react';
import { getBookingPetProfile } from '../lib/api';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '' : 'http://localhost:5001');

const REPORT_TYPES = {
  vaccination: { label: 'Vaccination', icon: 'vaccines', color: 'bg-emerald-100 text-emerald-700' },
  surgery: { label: 'Surgery', icon: 'surgical', color: 'bg-red-100 text-red-700' },
  prescription: { label: 'Prescription', icon: 'medication', color: 'bg-blue-100 text-blue-700' },
  lab_result: { label: 'Lab Result', icon: 'biotech', color: 'bg-purple-100 text-purple-700' },
  checkup: { label: 'Checkup', icon: 'monitor_heart', color: 'bg-amber-100 text-amber-700' },
  other: { label: 'Other', icon: 'description', color: 'bg-slate-100 text-slate-700' },
};

const formatSize = (bytes) =>
  bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const statusBadge = (status) => ({
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  COMPLETED: 'bg-primary-container/40 text-primary',
}[status] || 'bg-slate-100 text-slate-600');

export default function VetPetDetailModal({ appointment, onClose, onStatusChange }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previewReport, setPreviewReport] = useState(null);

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

  if (!appointment) return null;

  const pet = data?.pet;
  const owner = data?.owner;
  const booking = data?.booking || appointment;
  const reports = data?.reports || [];
  const fileUrl = (report) => `${API_BASE}${report.fileUrl}`;
  const isPdf = (r) => r.mimeType?.includes('pdf');
  const isImage = (r) => r.mimeType?.startsWith('image/');
  const typeInfo = (type) => REPORT_TYPES[type] || REPORT_TYPES.other;

  const healthColors = {
    HEALTHY: 'bg-green-100 text-green-700',
    'NEEDS CHECKUP': 'bg-amber-100 text-amber-700',
    SICK: 'bg-red-100 text-red-700',
    RESTING: 'bg-blue-100 text-blue-700',
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pet-detail-title"
      >
        <div
          className="bg-white rounded-[2rem] w-full max-w-2xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-100 shrink-0">
            <div className="flex gap-4 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-primary-container/40 flex items-center justify-center shrink-0 overflow-hidden">
                {pet?.imageUrl && pet.imageUrl !== '/image.png' ? (
                  <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-[28px] text-primary">pets</span>
                )}
              </div>
              <div className="min-w-0">
                <h2 id="pet-detail-title" className="text-xl font-extrabold text-slate-800 font-headline truncate">
                  {loading ? 'Loading...' : pet?.name || 'Pet Details'}
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  {booking.serviceName} · {new Date(booking.date).toLocaleDateString()} · {booking.timeSlot}
                </p>
                <span className={`inline-block mt-2 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest ${statusBadge(booking.status)}`}>
                  {booking.status}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 shrink-0 transition-colors"
              aria-label="Close"
            >
              <span className="material-symbols-outlined text-slate-600">close</span>
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {loading && (
              <div className="flex justify-center py-16">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {error && (
              <div className="text-center py-10">
                <span className="material-symbols-outlined text-[40px] text-red-300 block mb-2">error</span>
                <p className="text-slate-600 font-medium">{error}</p>
              </div>
            )}

            {!loading && !error && pet && (
              <>
                {/* Pet overview */}
                <section className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Pet Information</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {[
                      { label: 'Species', value: pet.species },
                      { label: 'Breed', value: pet.breed || '—' },
                      { label: 'Age', value: pet.age ? `${pet.age} yrs` : '—' },
                      { label: 'Weight', value: pet.weight ? `${pet.weight} kg` : '—' },
                      { label: 'Height', value: pet.height ? `${pet.height} cm` : '—' },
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
                      <p className="text-[14px] text-slate-700 font-medium">{pet.dietaryPreferences}</p>
                    </div>
                  )}
                  {pet.notes && (
                    <div className="mt-4 pt-4 border-t border-slate-200">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Medical Notes</p>
                      <p className="text-[14px] text-slate-600 italic">{pet.notes}</p>
                    </div>
                  )}
                </section>

                {/* Owner */}
                {owner && (
                  <section className="bg-white rounded-2xl p-5 border border-slate-100">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-3">Owner</h3>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary">person</span>
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{owner.name}</p>
                        {owner.email && <p className="text-[12px] text-slate-500">{owner.email}</p>}
                        {owner.phone && <p className="text-[12px] text-slate-500">{owner.phone}</p>}
                      </div>
                    </div>
                  </section>
                )}

                {/* Reports / medical history */}
                <section>
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">
                    Medical Reports & Documents ({reports.length})
                  </h3>
                  {reports.length === 0 ? (
                    <div className="bg-slate-50 rounded-2xl p-8 text-center border border-dashed border-slate-200">
                      <span className="material-symbols-outlined text-[40px] text-slate-200 block mb-2">folder_open</span>
                      <p className="text-slate-400 text-sm font-medium">No reports uploaded by the owner yet.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {reports.map((report) => {
                        const ti = typeInfo(report.type);
                        return (
                          <button
                            key={report._id}
                            type="button"
                            onClick={() => setPreviewReport(report)}
                            className="text-left bg-white rounded-xl p-4 border border-slate-100 hover:border-primary/30 hover:shadow-md transition-all group"
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${ti.color}`}>
                                <span className="material-symbols-outlined text-[20px]">{ti.icon}</span>
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-bold text-slate-800 text-[14px] truncate group-hover:text-primary">{report.title}</p>
                                <p className="text-[11px] text-slate-400 mt-0.5">{ti.label} · {formatSize(report.fileSize)}</p>
                                <p className="text-[11px] text-slate-400">{new Date(report.createdAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                            {report.description && (
                              <p className="text-[12px] text-slate-500 mt-2 line-clamp-2">{report.description}</p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>

          {/* Footer actions */}
          {!loading && booking.status === 'PENDING' && onStatusChange && (
            <div className="flex gap-3 p-6 border-t border-slate-100 shrink-0 bg-slate-50/50">
              <button
                type="button"
                onClick={() => onStatusChange(booking._id, 'CONFIRMED')}
                className="flex-1 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary-dim transition-all shadow-md shadow-primary/20"
              >
                Accept Booking
              </button>
              <button
                type="button"
                onClick={() => onStatusChange(booking._id, 'CANCELLED')}
                className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-red-50 hover:text-error transition-all"
              >
                Decline
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Report preview */}
      {previewReport && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4" onClick={() => setPreviewReport(null)}>
          <div className="bg-white rounded-[2rem] w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-slate-100 shrink-0">
              <div>
                <h3 className="font-bold text-slate-800">{previewReport.title}</h3>
                <p className="text-[12px] text-slate-500">{formatSize(previewReport.fileSize)} · {new Date(previewReport.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={fileUrl(previewReport)}
                  download={previewReport.fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-primary text-white rounded-xl text-[12px] font-bold"
                >
                  Download
                </a>
                <button type="button" onClick={() => setPreviewReport(null)} className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200">
                  <span className="material-symbols-outlined text-slate-600">close</span>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4 min-h-[300px]">
              {isImage(previewReport) ? (
                <img src={fileUrl(previewReport)} alt={previewReport.title} className="w-full h-auto max-h-[70vh] object-contain rounded-xl" />
              ) : isPdf(previewReport) ? (
                <embed src={fileUrl(previewReport)} type="application/pdf" className="w-full h-[60vh] rounded-xl" />
              ) : (
                <div className="flex flex-col items-center justify-center h-48 gap-3">
                  <span className="material-symbols-outlined text-[48px] text-slate-300">description</span>
                  <p className="text-slate-500 text-sm">Preview not available. Download to view.</p>
                  <a href={fileUrl(previewReport)} download={previewReport.fileName} className="px-5 py-2.5 bg-primary text-white rounded-xl font-bold text-sm">Download</a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
