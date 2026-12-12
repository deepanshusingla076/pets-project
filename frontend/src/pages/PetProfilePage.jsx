import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyPets, addPet, updatePet, deletePet, getMyBookings } from '../lib/api';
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

export default function PetProfilePage() {
  const [pets, setPets] = useState([]);
  const [activePet, setActivePet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Add Pet Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [newPet, setNewPet] = useState({ name: "", species: "Dog", breed: "", age: "", weight: "", height: "", dietaryPreferences: "", vaccinationStatus: "PENDING" });

  // Edit Pet Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editPet, setEditPet] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("petconnect_user");
    if (!stored) { navigate('/auth'); return; }
    setUser(JSON.parse(stored));

    async function loadPets() {
      try {
        const data = await getMyPets();
        setPets(data);
        if (data.length > 0) setActivePet(data[0]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadPets();
  }, [navigate]);

  const handleAddPetSubmit = async (e) => {
    e.preventDefault();
    if (!newPet.name || !newPet.species) return;

    const token = localStorage.getItem("petconnect_token");
    if (!token) {
      alert("Please sign in again to add a pet.");
      navigate('/auth');
      return;
    }

    setAddLoading(true);
    try {
      const createdPet = await addPet({
        ...newPet,
        imageUrl: newPet.imageUrl?.trim() || getSpeciesImage(newPet.species),
        age: Number(newPet.age) || 0,
        weight: newPet.weight ? Number(newPet.weight) : undefined,
        height: newPet.height ? Number(newPet.height) : undefined,
      });
      const updated = [createdPet, ...pets];
      setPets(updated);
      setActivePet(createdPet);
      setIsAddModalOpen(false);
      setNewPet({ name: "", species: "Dog", breed: "", age: "", weight: "", height: "", dietaryPreferences: "", vaccinationStatus: "PENDING" });
    } catch (err) {
        const status = err?.response?.status;
        const message = err?.response?.data?.message || err?.message;

        if (status === 401) {
          alert("Your session has expired. Please sign in again.");
          localStorage.removeItem("petconnect_token");
          localStorage.removeItem("petconnect_user");
          navigate('/auth');
          return;
        }

        if (!err?.response) {
          alert("Cannot reach server. Start backend and try again.");
          return;
        }

        alert(message || "Failed to add pet. Please try again.");
    } finally {
      setAddLoading(false);
    }
  };

  const openEdit = () => {
    if (!activePet) return;
    setEditPet({ ...activePet });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      const updated = await updatePet(activePet._id, {
        name: editPet.name, breed: editPet.breed, age: Number(editPet.age),
        weight: editPet.weight ? Number(editPet.weight) : undefined,
        height: editPet.height ? Number(editPet.height) : undefined,
        healthStatus: editPet.healthStatus, dietaryPreferences: editPet.dietaryPreferences,
        vaccinationStatus: editPet.vaccinationStatus, notes: editPet.notes, imageUrl: editPet.imageUrl,
      });
      setPets(pets.map(p => p._id === updated._id ? updated : p));
      setActivePet(updated);
      setIsEditModalOpen(false);
    } catch (err) {
      alert("Failed to update pet.");
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async (petId) => {
    if (!window.confirm("Are you sure you want to remove this pet?")) return;
    try {
      await deletePet(petId);
      const remaining = pets.filter(p => p._id !== petId);
      setPets(remaining);
      setActivePet(remaining.length > 0 ? remaining[0] : null);
    } catch (err) {
      alert("Failed to delete pet.");
    }
  };

  const statusColors = {
    'HEALTHY': 'bg-green-100 text-green-700',
    'NEEDS CHECKUP': 'bg-yellow-100 text-yellow-700',
    'SICK': 'bg-red-100 text-red-700',
    'RESTING': 'bg-blue-100 text-blue-700',
  };

  const vaccColors = {
    'VACCINATED': 'bg-primary-container/40 text-on-primary-container',
    'PENDING': 'bg-yellow-100 text-yellow-700',
    'OVERDUE': 'bg-red-100 text-red-700',
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-surface"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 md:space-y-8">

        {/* Pet Tabs */}
        {pets.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {pets.map(pet => (
              <button
                key={pet._id}
                onClick={() => { setActivePet(pet); setActiveTab('overview'); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[13px] transition-all shrink-0 ${activePet?._id === pet._id ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-white border border-slate-200 text-slate-600 hover:border-primary/30 hover:text-primary'}`}
              >
                <span className="material-symbols-outlined text-[16px]">pets</span>
                {pet.name}
              </button>
            ))}
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[13px] bg-white border-2 border-dashed border-primary/40 text-primary hover:bg-primary/5 transition-all shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              Add Pet
            </button>
          </div>
        )}

        {/* Hero Section */}
        {!activePet ? (
          <div className="text-center py-20 bg-white rounded-[2rem] border border-outline-variant/10 shadow-sm">
            <span className="material-symbols-outlined text-[64px] text-slate-200 mb-4 block">pets</span>
            <h2 className="text-2xl font-bold text-slate-700 mb-2">No Pets Found</h2>
            <p className="text-slate-500 mb-6 font-medium">Add your first pet to start tracking their health!</p>
            <button onClick={() => setIsAddModalOpen(true)} className="px-8 py-3 bg-primary text-white rounded-full font-bold shadow-md hover:bg-primary-dim transition-all">Add a Pet</button>
          </div>
        ) : (
          <section className="relative bg-white rounded-[2rem] p-6 md:p-10 overflow-hidden shadow-sm border border-outline-variant/5">
            <div className="absolute top-0 right-0 w-[60%] md:w-1/3 h-full bg-primary-container/40 rounded-l-[5rem] pointer-events-none"></div>
            <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8 lg:gap-10">
              {/* Pet Avatar */}
              <div className="relative shrink-0">
                <div className="w-40 h-40 md:w-48 md:h-48 rounded-[2rem] md:rounded-[3rem] overflow-hidden border-[6px] md:border-8 border-white shadow-xl">
                  <img className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    src={activePet.imageUrl || getSpeciesImage(activePet.species)}
                    onError={(e) => { e.target.onerror = null; e.target.src = getSpeciesImage(activePet.species); }}
                    alt={activePet.name}
                  />
                </div>
              </div>
              {/* Info */}
              <div className="flex-1 text-center lg:text-left">
                <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 mb-3 justify-center lg:justify-start">
                  <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 font-headline">{activePet.name}</h2>
                  <span className={`px-4 py-1.5 rounded-lg text-[12px] font-bold uppercase tracking-widest ${statusColors[activePet.healthStatus] || 'bg-slate-100 text-slate-600'}`}>{activePet.healthStatus}</span>
                </div>
                <p className="text-[15px] md:text-lg text-slate-500 font-medium mb-4">
                  {activePet.species} • {activePet.breed || "Mixed Breed"} • {activePet.age} {activePet.age === 1 ? 'year' : 'years'} old
                </p>
                <div className="flex flex-wrap gap-3 md:gap-4 justify-center lg:justify-start mb-4">
                  {activePet.weight && (
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-4 md:px-5 py-2.5 rounded-xl shadow-sm">
                      <span className="material-symbols-outlined text-primary text-[20px]">weight</span>
                      <span className="font-bold text-slate-700 text-[14px] md:text-[15px]">{activePet.weight} kg</span>
                    </div>
                  )}
                  {activePet.height && (
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-4 md:px-5 py-2.5 rounded-xl shadow-sm">
                      <span className="material-symbols-outlined text-primary text-[20px]">height</span>
                      <span className="font-bold text-slate-700 text-[14px] md:text-[15px]">{activePet.height} cm</span>
                    </div>
                  )}
                  <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-sm text-[13px] font-bold ${vaccColors[activePet.vaccinationStatus] || 'bg-slate-100 text-slate-600'}`}>
                    <span className="material-symbols-outlined text-[18px]">vaccines</span>
                    {activePet.vaccinationStatus}
                  </div>
                </div>
              </div>
              {/* Actions */}
              <div className="flex flex-col gap-3 w-full sm:w-auto">
                <button onClick={openEdit} className="w-full sm:w-auto px-8 py-3.5 bg-primary text-white rounded-xl font-bold shadow-md hover:bg-primary-dim hover:shadow-lg focus:scale-95 transition-all text-[14px]">
                  Edit Profile
                </button>
                <button onClick={() => handleDelete(activePet._id)} className="w-full sm:w-auto px-8 py-3.5 bg-white text-error border-2 border-red-100 rounded-xl font-bold hover:bg-red-50 transition-all text-[14px] flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">delete</span> Remove
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Tab Navigation */}
        {activePet && (
          <>
            <nav className="flex gap-6 md:gap-8 border-b border-slate-200 overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'health', label: 'Health Records' },
                { id: 'vaccination', label: 'Vaccinations' },
                { id: 'activity', label: 'Activity History' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 md:pb-4 text-[14px] md:text-[15px] font-bold transition-all whitespace-nowrap px-1 border-b-[3px] ${activeTab === tab.id ? 'text-primary border-primary font-extrabold font-headline' : 'text-slate-400 hover:text-slate-800 border-transparent hover:border-slate-300'}`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* Tab Content */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 md:gap-8">
              {activeTab === 'overview' && (
                <>
                  <div className="xl:col-span-5">
                    <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
                      <h3 className="text-xl md:text-2xl font-extrabold text-slate-800 font-headline mb-6">Vital Information</h3>
                      <div className="space-y-5">
                        <div>
                          <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1">Dietary Preferences</label>
                          <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl font-semibold text-slate-700 text-[14px]">{activePet.dietaryPreferences || "Standard diet"}</div>
                        </div>
                        {activePet.weight && (
                          <div>
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1">Weight</label>
                            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl font-semibold text-slate-700 text-[14px]">{activePet.weight} kg</div>
                          </div>
                        )}
                        {activePet.height && (
                          <div>
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1">Height</label>
                            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl font-semibold text-slate-700 text-[14px]">{activePet.height} cm</div>
                          </div>
                        )}
                        {activePet.notes && (
                          <div>
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1">Notes</label>
                            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl font-semibold text-slate-700 text-[14px] italic">{activePet.notes}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="xl:col-span-7">
                    <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10 h-full">
                      <h3 className="text-xl md:text-2xl font-extrabold text-slate-800 font-headline mb-6">Quick Actions</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Link to="/book" className="flex flex-col items-start p-5 bg-primary-container/20 rounded-2xl border border-primary/10 hover:bg-primary-container/30 transition-all group">
                          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-md shadow-primary/20">
                            <span className="material-symbols-outlined text-white">calendar_add_on</span>
                          </div>
                          <h4 className="font-bold text-slate-800 mb-1">Book Appointment</h4>
                          <p className="text-sm text-slate-500">Schedule a vet visit or grooming</p>
                        </Link>
                        <Link to="/marketplace" className="flex flex-col items-start p-5 bg-secondary-container/20 rounded-2xl border border-secondary/10 hover:bg-secondary-container/30 transition-all group">
                          <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-md">
                            <span className="material-symbols-outlined text-white">search</span>
                          </div>
                          <h4 className="font-bold text-slate-800 mb-1">Find a Provider</h4>
                          <p className="text-sm text-slate-500">Browse vets & caretakers near you</p>
                        </Link>
                        <Link to="/emergency" className="flex flex-col items-start p-5 bg-red-50 rounded-2xl border border-red-100 hover:bg-red-100 transition-all group">
                          <div className="w-12 h-12 bg-error rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-md">
                            <span className="material-symbols-outlined text-white">emergency</span>
                          </div>
                          <h4 className="font-bold text-slate-800 mb-1">Emergency SOS</h4>
                          <p className="text-sm text-slate-500">Find 24/7 emergency clinics</p>
                        </Link>
                        <Link to="/community" className="flex flex-col items-start p-5 bg-tertiary-container/20 rounded-2xl border border-tertiary/10 hover:bg-tertiary-container/30 transition-all group">
                          <div className="w-12 h-12 bg-tertiary rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-md">
                            <span className="material-symbols-outlined text-white">forum</span>
                          </div>
                          <h4 className="font-bold text-slate-800 mb-1">Community</h4>
                          <p className="text-sm text-slate-500">Ask other pet parents for tips</p>
                        </Link>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'health' && (
                <div className="xl:col-span-12">
                  <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
                    <h3 className="text-xl md:text-2xl font-extrabold text-slate-800 font-headline mb-6">Medical Timeline</h3>
                    <div className="relative space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
                      <div className="relative pl-10 group cursor-pointer hover:bg-slate-50 p-2 -ml-2 rounded-xl transition-colors">
                        <div className="absolute left-[2px] top-2.5 w-[20px] h-[20px] rounded-full bg-primary/20 flex items-center justify-center ring-4 ring-white">
                          <div className="w-[8px] h-[8px] rounded-full bg-primary"></div>
                        </div>
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Last updated: {new Date(activePet.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                        <h4 className="font-bold text-[15px] text-slate-800 mb-0.5 group-hover:text-primary transition-colors">Profile Updated</h4>
                        <p className="text-[13px] text-slate-500 font-medium">Pet profile information was last updated.</p>
                      </div>
                      <div className="relative pl-10 group cursor-pointer hover:bg-slate-50 p-2 -ml-2 rounded-xl transition-colors">
                        <div className="absolute left-[2px] top-2.5 w-[20px] h-[20px] rounded-full bg-secondary/20 flex items-center justify-center ring-4 ring-white">
                          <div className="w-[8px] h-[8px] rounded-full bg-secondary"></div>
                        </div>
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5">{new Date(activePet.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                        <h4 className="font-bold text-[15px] text-slate-800 mb-0.5">Pet Profile Created</h4>
                        <p className="text-[13px] text-slate-500 font-medium">{activePet.name} was added to PetConnect. Welcome!</p>
                      </div>
                    </div>
                    <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                      <p className="text-slate-400 text-sm mb-4">Add health records by securely uploading medical reports.</p>
                      <Link to="/reports" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim transition-all shadow-md">
                        <span className="material-symbols-outlined">upload_file</span> Upload Report
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'vaccination' && (
                <div className="xl:col-span-12">
                  <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl md:text-2xl font-extrabold text-slate-800 font-headline">Vaccination Status</h3>
                      <span className={`px-4 py-2 rounded-full font-bold text-sm ${vaccColors[activePet.vaccinationStatus] || 'bg-slate-100 text-slate-600'}`}>{activePet.vaccinationStatus}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { name: "Rabies", date: "Due for renewal", status: activePet.vaccinationStatus === 'VACCINATED' ? 'done' : 'pending' },
                        { name: "DHPP (Distemper, Hepatitis, Parvo, Parainfluenza)", date: "Annual checkup needed", status: activePet.vaccinationStatus === 'VACCINATED' ? 'done' : 'pending' },
                        { name: "Bordetella (Kennel Cough)", date: "Every 6-12 months", status: 'pending' },
                        { name: "Leptospirosis", date: "Annual", status: 'pending' },
                      ].map((vax, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${vax.status === 'done' ? 'bg-green-100' : 'bg-yellow-100'}`}>
                            <span className={`material-symbols-outlined text-[20px] ${vax.status === 'done' ? 'text-green-600' : 'text-yellow-600'}`} style={{fontVariationSettings: "'FILL' 1"}}>{vax.status === 'done' ? 'check_circle' : 'schedule'}</span>
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 text-[14px]">{vax.name}</p>
                            <p className="text-[12px] text-slate-500">{vax.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 text-center">
                      <Link to="/book" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim transition-all">
                        <span className="material-symbols-outlined">vaccines</span> Update Vaccinations via Vet
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'activity' && (
                <div className="xl:col-span-12">
                  <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
                    <h3 className="text-xl md:text-2xl font-extrabold text-slate-800 font-headline mb-6">Activity History</h3>
                    <div className="text-center py-12">
                      <span className="material-symbols-outlined text-[64px] text-slate-200 mb-4 block">fitness_center</span>
                      <p className="text-slate-500 font-medium mb-4">No activity data yet. Connect a smart collar to track your pet's activity automatically.</p>
                      <Link to="/marketplace" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim transition-all">
                        <span className="material-symbols-outlined">storefront</span> Browse Smart Collars
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Add Pet Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-8 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold font-headline text-slate-800">Add New Pet</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
                <span className="material-symbols-outlined text-slate-600">close</span>
              </button>
            </div>
            <form onSubmit={handleAddPetSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Pet Name *</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50" placeholder="e.g. Buddy" value={newPet.name} onChange={e => setNewPet({...newPet, name: e.target.value})} required />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Species *</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={newPet.species} onChange={e => setNewPet({...newPet, species: e.target.value})}>
                    {["Dog", "Cat", "Bird", "Rabbit", "Hamster", "Fish", "Reptile", "Other"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Breed</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. Golden Retriever" value={newPet.breed} onChange={e => setNewPet({...newPet, breed: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Age (years)</label>
                  <input type="number" min="0" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. 3" value={newPet.age} onChange={e => setNewPet({...newPet, age: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Weight (kg)</label>
                  <input type="number" min="0" step="0.1" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. 25.5" value={newPet.weight} onChange={e => setNewPet({...newPet, weight: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Height (cm)</label>
                  <input type="number" min="0" step="0.1" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. 60" value={newPet.height} onChange={e => setNewPet({...newPet, height: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Health Status</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={newPet.healthStatus} onChange={e => setNewPet({...newPet, healthStatus: e.target.value})}>
                    {["HEALTHY", "NEEDS CHECKUP", "SICK", "RESTING"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Vaccination</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={newPet.vaccinationStatus} onChange={e => setNewPet({...newPet, vaccinationStatus: e.target.value})}>
                    {["PENDING", "VACCINATED", "OVERDUE"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Dietary Preferences</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. Grain-free, Raw diet" value={newPet.dietaryPreferences} onChange={e => setNewPet({...newPet, dietaryPreferences: e.target.value})} />
                </div>
                <div className="col-span-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Photo URL (optional)</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="https://..." value={newPet.imageUrl || ''} onChange={e => setNewPet({...newPet, imageUrl: e.target.value})} />
                </div>
              </div>
              <button type="submit" disabled={addLoading} className="w-full py-4 bg-primary text-white rounded-xl font-bold text-[15px] hover:bg-primary-dim transition-all shadow-md hover:shadow-lg disabled:opacity-50">
                {addLoading ? "Adding..." : "Add Pet"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Pet Modal */}
      {isEditModalOpen && editPet && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-8 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold font-headline text-slate-800">Edit {editPet.name}</h2>
              <button onClick={() => setIsEditModalOpen(false)} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
                <span className="material-symbols-outlined text-slate-600">close</span>
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Pet Name</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={editPet.name} onChange={e => setEditPet({...editPet, name: e.target.value})} required />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Breed</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={editPet.breed || ''} onChange={e => setEditPet({...editPet, breed: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Age (years)</label>
                  <input type="number" min="0" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={editPet.age || ''} onChange={e => setEditPet({...editPet, age: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Weight (kg)</label>
                  <input type="number" min="0" step="0.1" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={editPet.weight || ''} onChange={e => setEditPet({...editPet, weight: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Height (cm)</label>
                  <input type="number" min="0" step="0.1" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={editPet.height || ''} onChange={e => setEditPet({...editPet, height: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Health Status</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={editPet.healthStatus || 'HEALTHY'} onChange={e => setEditPet({...editPet, healthStatus: e.target.value})}>
                    {["HEALTHY", "NEEDS CHECKUP", "SICK", "RESTING"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Vaccination</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={editPet.vaccinationStatus || 'PENDING'} onChange={e => setEditPet({...editPet, vaccinationStatus: e.target.value})}>
                    {["PENDING", "VACCINATED", "OVERDUE"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Dietary Preferences</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={editPet.dietaryPreferences || ''} onChange={e => setEditPet({...editPet, dietaryPreferences: e.target.value})} />
                </div>
                <div className="col-span-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Photo URL</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={editPet.imageUrl || ''} onChange={e => setEditPet({...editPet, imageUrl: e.target.value})} />
                </div>
                <div className="col-span-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Notes</label>
                  <textarea className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 resize-none" rows={3} value={editPet.notes || ''} onChange={e => setEditPet({...editPet, notes: e.target.value})} />
                </div>
              </div>
              <button type="submit" disabled={editLoading} className="w-full py-4 bg-primary text-white rounded-xl font-bold text-[15px] hover:bg-primary-dim transition-all shadow-md hover:shadow-lg disabled:opacity-50">
                {editLoading ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
