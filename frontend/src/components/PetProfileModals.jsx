import { useEffect, useRef, useState } from "react";

export function AddPetModal({ pet, setPet, selectedPhotoFile, setSelectedPhotoFile, loading, onSubmit, onClose }) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [photoError, setPhotoError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!selectedPhotoFile) {
      setPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(selectedPhotoFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedPhotoFile]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    const isJpegMime = !file.type || ["image/jpeg", "image/jpg", "image/pjpeg"].includes(file.type.toLowerCase());
    const isJpegExt = ext === "jpg" || ext === "jpeg";

    if (!isJpegMime || !isJpegExt) {
      setPhotoError("Please select a JPG or JPEG image (.jpg or .jpeg).");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setPhotoError("");
    setSelectedPhotoFile?.(file);
  };

  const handleClearFile = () => {
    setSelectedPhotoFile?.(null);
    setPhotoError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const activePreview = previewUrl || pet.imageUrl?.trim() || "";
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
                {["PENDING", "VACCINATED"].map((status) => <option key={status}>{status}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Dietary Preferences</label>
              <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. Grain-free, Raw diet" value={pet.dietaryPreferences} onChange={(event) => setPet({ ...pet, dietaryPreferences: event.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Pet Photo (JPG / JPEG from device)</label>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={fileInputRef}
                    id="add-pet-photo-file"
                    type="file"
                    accept=".jpg,.jpeg,image/jpeg"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="add-pet-photo-file"
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-bold text-slate-700 hover:border-primary/40 hover:text-primary cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">upload</span>
                    {selectedPhotoFile ? "Change Image" : "Choose JPG / JPEG"}
                  </label>
                  {selectedPhotoFile && (
                    <div className="flex items-center gap-2 text-[12px] text-slate-600 min-w-0">
                      <span className="truncate max-w-[180px] font-medium">{selectedPhotoFile.name}</span>
                      <button
                        type="button"
                        onClick={handleClearFile}
                        className="text-error font-bold hover:underline shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {photoError && (
                  <p className="text-[12px] font-semibold text-error">{photoError}</p>
                )}

                {activePreview && (
                  <div className="w-28 h-28 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">
                    <img
                      src={activePreview}
                      alt="Selected pet preview"
                      className="w-full h-full object-cover"
                      onError={(event) => { event.currentTarget.style.display = "none"; }}
                      onLoad={(event) => { event.currentTarget.style.display = "block"; }}
                    />
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Or Photo URL (optional)</label>
                  <input
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="https://..."
                    value={pet.imageUrl || ""}
                    onChange={(event) => {
                      if (selectedPhotoFile) handleClearFile();
                      setPet({ ...pet, imageUrl: event.target.value });
                    }}
                  />
                </div>
              </div>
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
                {["PENDING", "VACCINATED"].map((status) => <option key={status}>{status}</option>)}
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
