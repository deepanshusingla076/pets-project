import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getProviders } from '../lib/api';
import { useGeolocation } from '../hooks/useGeolocation';
import DashboardLayout from '../components/DashboardLayout';

const SORT_OPTIONS = [
  { value: 'nearest', label: 'Nearest First', icon: 'near_me' },
  { value: 'rating', label: 'Top Rated', icon: 'star' },
  { value: 'price_low', label: 'Price: Low–High', icon: 'arrow_upward' },
  { value: 'price_high', label: 'Price: High–Low', icon: 'arrow_downward' },
];

const getProviderRating = (provider) => {
  const value = Number(provider?.rating);
  return Number.isFinite(value) ? value : 0;
};

export default function SmartMatchingPage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState('vet');
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(200);
  const [searchQuery, setSearchQuery] = useState('');
  const [nearMeOnly, setNearMeOnly] = useState(false);
  const [sortBy, setSortBy] = useState('nearest');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const geo = useGeolocation({ autoDetect: true });
  // Fetch providers when role or location changes
  useEffect(() => {
    setLoading(true);
    setProviders([]);
    const loc = geo.hasLocation ? { lat: geo.latitude, lng: geo.longitude, maxDistance: 100 } : {};
    getProviders(selectedRole, loc)
      .then(data => setProviders(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedRole, geo.hasLocation, geo.latitude, geo.longitude]);

  // Get unique specialties from providers
  const specialties = useMemo(() => {
    const all = providers.map(p => p.specialization).filter(Boolean);
    return [...new Set(all)];
  }, [providers]);

  // Filter + sort
  const filtered = useMemo(() => {
    let list = providers.filter(p => {
      const rating = getProviderRating(p);
      if (minRating > 0 && rating < minRating) return false;
      if (maxPrice < 200 && (p.hourlyRate || 0) > maxPrice) return false;
      if (nearMeOnly && (!p.distance || p.distance > 15)) return false;
      if (selectedSpecialty && p.specialization !== selectedSpecialty) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!p.name?.toLowerCase().includes(q) && !(p.specialization || '').toLowerCase().includes(q) && !(p.bio || '').toLowerCase().includes(q)) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'nearest':
        list = [...list].sort((a, b) => (a.distance ?? 999) - (b.distance ?? 999));
        break;
      case 'rating':
        list = [...list].sort((a, b) => getProviderRating(b) - getProviderRating(a));
        break;
      case 'price_low':
        list = [...list].sort((a, b) => (a.hourlyRate || 0) - (b.hourlyRate || 0));
        break;
      case 'price_high':
        list = [...list].sort((a, b) => (b.hourlyRate || 0) - (a.hourlyRate || 0));
        break;
      default:
        break;
    }
    return list;
  }, [providers, minRating, maxPrice, nearMeOnly, sortBy, searchQuery, selectedSpecialty]);

  const resetFilters = () => {
    setMinRating(0); setMaxPrice(200); setSearchQuery('');
    setNearMeOnly(false); setSelectedSpecialty(''); setSortBy('nearest');
  };
  const activeFilterCount = [minRating > 0, maxPrice < 200, nearMeOnly, selectedSpecialty].filter(Boolean).length;

  return (
    <DashboardLayout>
      {/* Hero */}
      <div className="relative bg-slate-900 overflow-hidden mx-4 md:mx-8 mt-4 md:mt-8 rounded-[3rem] shadow-2xl">
        <div className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&q=80&w=1200')" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
        <div className="relative z-10 px-8 py-14 md:py-20 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-[11px] font-black uppercase tracking-widest px-4 py-2 rounded-full border border-white/10 mb-5">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Smart Location-Aware Matching
          </div>
          <h1 className="font-headline text-4xl md:text-5xl font-extrabold text-white mb-4 drop-shadow-lg">
            Find the Perfect Care
          </h1>
          <p className="text-white/75 text-lg mb-8 max-w-2xl mx-auto font-medium">
            Connect with top-rated professionals near you, sorted by distance and rating.
          </p>
          <div className="inline-flex bg-white/10 backdrop-blur-md p-1.5 rounded-full border border-white/20 shadow-xl">
            {[{ val: 'vet', label: '🩺 Veterinarians' }, { val: 'caretaker', label: '🐾 Caretakers' }].map(({ val, label }) => (
              <button key={val} onClick={() => setSelectedRole(val)}
                className={`px-8 py-3 rounded-full text-sm font-bold transition-all ${selectedRole === val ? 'bg-white text-slate-900 shadow-lg' : 'text-white hover:bg-white/10'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row p-4 md:p-8 gap-6 md:gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full lg:w-80 shrink-0">
          <div className="sticky top-28 space-y-4">
            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-outline-variant/10">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-[17px] font-extrabold text-slate-800 flex items-center gap-2 font-headline">
                  <span className="material-symbols-outlined text-primary">tune</span> Smart Filters
                </h2>
                {activeFilterCount > 0 && (
                  <button onClick={resetFilters} className="text-[11px] font-black text-primary bg-primary/10 px-3 py-1.5 rounded-full hover:bg-primary/20 transition-colors flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">close</span> Reset ({activeFilterCount})
                  </button>
                )}
              </div>

              {/* Search */}
              <div className="mb-5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Search</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                    <span className="material-symbols-outlined text-lg">search</span>
                  </span>
                  <input
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 py-2.5 text-[13px] font-medium focus:bg-white focus:border-primary/40 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                    placeholder="Name, specialty, bio…"
                  />
                </div>
              </div>

              {/* Sort */}
              <div className="mb-5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Sort By</label>
                <div className="grid grid-cols-2 gap-2">
                  {SORT_OPTIONS.map(opt => (
                    <button key={opt.value} onClick={() => setSortBy(opt.value)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold flex items-center gap-1 justify-center transition-all border ${sortBy === opt.value ? 'bg-primary text-white border-primary' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}>
                      <span className="material-symbols-outlined text-[14px]">{opt.icon}</span> {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Specialty */}
              {specialties.length > 0 && (
                <div className="mb-5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Specialty</label>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => setSelectedSpecialty('')}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all border ${!selectedSpecialty ? 'bg-primary text-white border-primary' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}>
                      All
                    </button>
                    {specialties.map(s => (
                      <button key={s} onClick={() => setSelectedSpecialty(selectedSpecialty === s ? '' : s)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all border ${selectedSpecialty === s ? 'bg-primary text-white border-primary' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Rating */}
              <div className="mb-5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Minimum Rating</label>
                <div className="space-y-2">
                  {[0, 3, 4, 4.5].map(r => (
                    <label key={r} className="flex items-center cursor-pointer group p-2 hover:bg-slate-50 -ml-2 rounded-xl transition-colors">
                      <input type="radio" name="rating" checked={minRating === r} onChange={() => setMinRating(r)} className="w-4 h-4 accent-primary" />
                      <span className="ml-3 text-[13px] font-bold text-slate-600">{r === 0 ? 'Any Rating' : `${r}+ Stars ⭐`}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="mb-5">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Max Rate</label>
                  <span className="text-[12px] font-extrabold text-primary bg-primary/5 px-2.5 py-1 rounded-md">
                    {maxPrice >= 200 ? 'Any' : `₹${maxPrice}/hr`}
                  </span>
                </div>
                <input className="w-full h-2 bg-slate-100 rounded-full appearance-none accent-primary cursor-pointer" max="200" min="10" step="10" type="range" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} />
              </div>

              {/* Near Me */}
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Location</label>
                <button
                  onClick={() => setNearMeOnly(!nearMeOnly)}
                  className={`w-full py-3 rounded-[1.2rem] font-bold text-[13px] flex items-center justify-center gap-2 transition-all border ${nearMeOnly ? 'bg-primary text-white border-primary shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                >
                  <span className="material-symbols-outlined text-[18px]">{nearMeOnly ? 'my_location' : 'location_searching'}</span>
                  {nearMeOnly ? 'Near Me (≤15km)' : 'Show Near Me'}
                </button>
                {geo.hasLocation && <p className="text-[10px] text-green-600 font-bold mt-2 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />Location active</p>}
                {!geo.hasLocation && !geo.loading && (
                  <button onClick={geo.detect} className="mt-2 text-[10px] text-amber-600 font-bold hover:underline flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px]">location_off</span> Enable location
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Provider Grid */}
        <section className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-3">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 font-headline">
                {selectedRole === 'vet' ? '🩺 Veterinarians' : '🐾 Caretakers'}
              </h2>
              <p className="text-[14px] text-slate-500 font-medium mt-1">
                {loading ? 'Loading…' : `${filtered.length} provider${filtered.length !== 1 ? 's' : ''} found`}
                {geo.hasLocation && ` · sorted by ${SORT_OPTIONS.find(s => s.value === sortBy)?.label}`}
              </p>
            </div>
            {!geo.hasLocation && !geo.loading && (
              <button onClick={geo.detect} className="px-4 py-2.5 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl text-[12px] font-bold flex items-center gap-2 hover:bg-amber-100 transition-all">
                <span className="material-symbols-outlined text-[16px]">my_location</span> Enable Location for Distance
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-72 bg-white rounded-[2rem] animate-pulse border border-slate-100" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-[2rem] p-12 text-center border border-outline-variant/10 shadow-sm">
              <span className="material-symbols-outlined text-[64px] text-slate-200 block mb-4">person_search</span>
              <h3 className="text-xl font-bold text-slate-700 mb-2">
                {providers.length === 0 ? `No ${selectedRole === 'vet' ? 'Vets' : 'Caretakers'} Registered Yet` : 'No Results'}
              </h3>
              <p className="text-slate-400 mb-6 max-w-md mx-auto text-[14px]">
                {providers.length === 0
                  ? `No ${selectedRole === 'vet' ? 'veterinarians' : 'caretakers'} have registered on PetConnect yet. Share the link with your local vet!`
                  : 'Try adjusting your filters or expanding the search radius.'}
              </p>
              {providers.length > 0 && (
                <button onClick={resetFilters} className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim transition-all">
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-6">
              {filtered.map((prov, idx) => (
                <div key={prov._id} className="bg-white rounded-[2rem] overflow-hidden group hover:shadow-[0_20px_40px_rgba(0,0,0,0.07)] border border-outline-variant/10 transition-all duration-500 hover:-translate-y-1.5 flex flex-col relative">
                  {/* Ranking badge */}
                  {idx < 3 && geo.hasLocation && sortBy === 'nearest' && (
                    <div className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full text-white text-[11px] font-black flex items-center justify-center shadow-lg ${idx === 0 ? 'bg-amber-400' : idx === 1 ? 'bg-slate-400' : 'bg-amber-700'}`}>
                      #{idx + 1}
                    </div>
                  )}

                  {/* Header */}
                  <div className="h-44 relative overflow-hidden shrink-0 bg-gradient-to-br from-primary-container/30 to-secondary-container/20">
                    {prov.profileImage ? (
                      <img src={prov.profileImage} alt={prov.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-primary font-black text-4xl shadow-inner">
                          {prov.name?.charAt(0).toUpperCase()}
                        </div>
                      </div>
                    )}
                    {getProviderRating(prov) > 0 && (
                      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1 shadow-sm">
                        <span className="material-symbols-outlined text-amber-400 text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                        <span className="text-[12px] font-black text-slate-800">{getProviderRating(prov).toFixed(1)}</span>
                        {prov.reviewCount > 0 && <span className="text-[10px] text-slate-400">({prov.reviewCount})</span>}
                      </div>
                    )}
                    {prov.isAvailable && (
                      <div className="absolute bottom-4 left-4 bg-green-500 text-white px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" /> Available
                      </div>
                    )}
                    {prov.distance != null && (
                      <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                        <span className="material-symbols-outlined text-primary text-[13px]">near_me</span>
                        <span className="text-[11px] font-black text-slate-800">{prov.distance} km</span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-lg font-extrabold text-slate-800 font-headline leading-tight mb-0.5 group-hover:text-primary transition-colors">{prov.name}</h3>
                        {prov.specialization && <p className="text-[12px] text-slate-500 font-medium">{prov.specialization}</p>}
                        {prov.yearsExperience > 0 && (
                          <p className="text-[12px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <span className="material-symbols-outlined text-[14px]">schedule</span>
                            {prov.yearsExperience} yr{prov.yearsExperience !== 1 ? 's' : ''} experience
                          </p>
                        )}
                      </div>
                      {prov.hourlyRate > 0 && (
                        <div className="text-right shrink-0">
                          <p className="text-xl font-black text-primary tracking-tighter">₹{prov.hourlyRate}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">per hour</p>
                        </div>
                      )}
                    </div>

                    {prov.bio && <p className="text-[12px] text-slate-500 leading-relaxed mb-3 line-clamp-2">{prov.bio}</p>}

                    {prov.services?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {prov.services.slice(0, 3).map((svc, i) => (
                          <span key={i} className="px-2.5 py-1 bg-primary/10 text-primary-dim rounded-lg text-[10px] font-bold border border-primary/10">{svc}</span>
                        ))}
                        {prov.services.length > 3 && <span className="px-2.5 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold">+{prov.services.length - 3}</span>}
                      </div>
                    )}

                    <Link
                      to={`/book?providerId=${prov._id}`}
                      className="mt-auto w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-primary hover:shadow-lg hover:shadow-primary/30 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 text-[13px]"
                    >
                      Book Now
                      <span className="material-symbols-outlined text-[17px]">arrow_forward</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
