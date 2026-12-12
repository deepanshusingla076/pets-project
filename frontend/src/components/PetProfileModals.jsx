export function AddPetModal({ pet, setPet, loading, onSubmit, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-[2rem] p-5 sm:p-8 w-full max-w-lg shadow-2xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold font-headline text-slate-800">Add New Pet</h2>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
            <span className="material-symbols-outlined text-slate-600">close</span>
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Pet Name *</label>
              <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50" placeholder="e.g. Buddy" value={pet.name} onChange={(event) => setPet({ ...pet, name: event.target.value })} required />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Species *</label>
              <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.species} onChange={(event) => setPet({ ...pet, species: event.target.value })}>
                {["Dog", "Cat", "Bird", "Rabbit", "Hamster", "Fish", "Reptile", "Other"].map((species) => <option key={species}>{species}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Breed</label>
              <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. Golden Retriever" value={pet.breed} onChange={(event) => setPet({ ...pet, breed: event.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Age (years)</label>
              <input type="number" min="0" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. 3" value={pet.age} onChange={(event) => setPet({ ...pet, age: event.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Weight (kg)</label>
              <input type="number" min="0" step="0.1" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. 25.5" value={pet.weight} onChange={(event) => setPet({ ...pet, weight: event.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Height (cm)</label>
              <input type="number" min="0" step="0.1" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. 60" value={pet.height} onChange={(event) => setPet({ ...pet, height: event.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Health Status</label>
              <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.healthStatus} onChange={(event) => setPet({ ...pet, healthStatus: event.target.value })}>
                {["HEALTHY", "NEEDS CHECKUP", "SICK", "RESTING"].map((status) => <option key={status}>{status}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Vaccination</label>
              <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.vaccinationStatus} onChange={(event) => setPet({ ...pet, vaccinationStatus: event.target.value })}>
                {["PENDING", "VACCINATED", "OVERDUE"].map((status) => <option key={status}>{status}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Dietary Preferences</label>
              <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. Grain-free, Raw diet" value={pet.dietaryPreferences} onChange={(event) => setPet({ ...pet, dietaryPreferences: event.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Photo URL (optional)</label>
              <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="https://..." value={pet.imageUrl || ""} onChange={(event) => setPet({ ...pet, imageUrl: event.target.value })} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full py-4 bg-primary text-white rounded-xl font-bold text-[15px] hover:bg-primary-dim transition-all shadow-md hover:shadow-lg disabled:opacity-50">
            {loading ? "Adding..." : "Add Pet"}
          </button>
        </form>
      </div>
    </div>
  );
}

export function EditPetModal({ pet, setPet, loading, onSubmit, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-[2rem] p-5 sm:p-8 w-full max-w-lg shadow-2xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold font-headline text-slate-800">Edit {pet.name}</h2>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
            <span className="material-symbols-outlined text-slate-600">close</span>
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Pet Name</label>
              <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.name} onChange={(event) => setPet({ ...pet, name: event.target.value })} required />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Breed</label>
              <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.breed || ""} onChange={(event) => setPet({ ...pet, breed: event.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Age (years)</label>
              <input type="number" min="0" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.age || ""} onChange={(event) => setPet({ ...pet, age: event.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Weight (kg)</label>
              <input type="number" min="0" step="0.1" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.weight || ""} onChange={(event) => setPet({ ...pet, weight: event.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Height (cm)</label>
              <input type="number" min="0" step="0.1" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.height || ""} onChange={(event) => setPet({ ...pet, height: event.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Health Status</label>
              <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.healthStatus || "HEALTHY"} onChange={(event) => setPet({ ...pet, healthStatus: event.target.value })}>
                {["HEALTHY", "NEEDS CHECKUP", "SICK", "RESTING"].map((status) => <option key={status}>{status}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Vaccination</label>
              <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.vaccinationStatus || "PENDING"} onChange={(event) => setPet({ ...pet, vaccinationStatus: event.target.value })}>
                {["PENDING", "VACCINATED", "OVERDUE"].map((status) => <option key={status}>{status}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Dietary Preferences</label>
              <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.dietaryPreferences || ""} onChange={(event) => setPet({ ...pet, dietaryPreferences: event.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Photo URL</label>
              <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={pet.imageUrl || ""} onChange={(event) => setPet({ ...pet, imageUrl: event.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Notes</label>
              <textarea className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 resize-none" rows={3} value={pet.notes || ""} onChange={(event) => setPet({ ...pet, notes: event.target.value })} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full py-4 bg-primary text-white rounded-xl font-bold text-[15px] hover:bg-primary-dim transition-all shadow-md hover:shadow-lg disabled:opacity-50">
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
