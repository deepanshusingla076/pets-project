import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { getMyPets, getReports, uploadReport, deleteReport } from "../lib/api";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "" : "http://localhost:5001");

const TYPES = [
  { value: "vaccination", label: "Vaccination", icon: "vaccines", color: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  { value: "surgery", label: "Surgery", icon: "surgical", color: "bg-red-100 text-red-700", dot: "bg-red-500" },
  { value: "prescription", label: "Prescription", icon: "medication", color: "bg-blue-100 text-blue-700", dot: "bg-blue-500" },
  { value: "lab_result", label: "Lab Result", icon: "biotech", color: "bg-purple-100 text-purple-700", dot: "bg-purple-500" },
  { value: "checkup", label: "Checkup", icon: "monitor_heart", color: "bg-amber-100 text-amber-700", dot: "bg-amber-500" },
  { value: "other", label: "Other", icon: "description", color: "bg-slate-100 text-slate-700", dot: "bg-slate-400" },
];

const formatSize = (bytes) =>
  bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
const getTypeInfo = (type) => TYPES.find((t) => t.value === type) || TYPES[5];

export default function ReportStoragePage() {
  const [pets, setPets] = useState([]);
  const [activePetId, setActivePetId] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [filterType, setFilterType] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadForm, setUploadForm] = useState({ title: "", type: "other", description: "", tags: "" });
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [previewReport, setPreviewReport] = useState(null); // PDF/image preview modal
  const fileRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("petconnect_user");
    if (!stored) { navigate("/auth"); return; }
    getMyPets()
      .then((data) => { setPets(data); if (data.length > 0) setActivePetId(data[0]._id); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [navigate]);

  useEffect(() => {
    if (!activePetId) return;
    setLoading(true);
    getReports(activePetId, filterType ? { type: filterType } : {})
      .then(setReports)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activePetId, filterType]);

  // Client-side search filter
  const filteredReports = useMemo(() => {
    if (!searchQuery.trim()) return reports;
    const q = searchQuery.toLowerCase();
    return reports.filter(
      (r) =>
        r.title?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }, [reports, searchQuery]);

  // Type summary counts
  const typeCounts = useMemo(() => {
    const counts = {};
    reports.forEach((r) => { counts[r.type] = (counts[r.type] || 0) + 1; });
    return counts;
  }, [reports]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile || !activePetId) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      fd.append("title", uploadForm.title || selectedFile.name);
      fd.append("type", uploadForm.type);
      fd.append("description", uploadForm.description);
      if (uploadForm.tags)
        fd.append("tags", JSON.stringify(uploadForm.tags.split(",").map((t) => t.trim()).filter(Boolean)));
      const newReport = await uploadReport(activePetId, fd);
      setReports([newReport, ...reports]);
      setShowUpload(false);
      setSelectedFile(null);
      setUploadForm({ title: "", type: "other", description: "", tags: "" });
    } catch (err) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (reportId) => {
    if (!window.confirm("Delete this report? This cannot be undone.")) return;
    try {
      await deleteReport(reportId);
      setReports(reports.filter((r) => r._id !== reportId));
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files[0]) setSelectedFile(e.dataTransfer.files[0]);
  };

  const activePet = pets.find((p) => p._id === activePetId);
  const fileUrl = (report) => `${API_BASE}${report.fileUrl}`;
  const isPdf = (r) => r.mimeType?.includes("pdf");
  const isImage = (r) => r.mimeType?.startsWith("image/");

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-800 font-headline">
              Health Records
            </h1>
            <p className="text-slate-500 font-medium mt-1">
              Securely store medical reports, vaccinations & documents
            </p>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 hover:bg-primary-dim transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">upload_file</span> Upload Report
          </button>
        </div>

        {/* Pet Tabs */}
        {pets.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {pets.map((pet) => (
              <button
                key={pet._id}
                onClick={() => { setActivePetId(pet._id); setFilterType(""); setSearchQuery(""); }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-bold text-[13px] transition-all shrink-0 ${
                  activePetId === pet._id
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-primary/30"
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">pets</span> {pet.name}
                {typeCounts && activePetId === pet._id && reports.length > 0 && (
                  <span className="ml-1 bg-white/20 rounded-full px-1.5 text-[10px] font-black">{reports.length}</span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Type Summary Bar */}
        {reports.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-wrap gap-3">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest self-center mr-2">Summary:</span>
            {TYPES.filter((t) => typeCounts[t.value]).map((t) => (
              <button
                key={t.value}
                onClick={() => setFilterType(filterType === t.value ? "" : t.value)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-bold transition-all ${
                  filterType === t.value ? "ring-2 ring-offset-1 ring-primary shadow-md" : "hover:shadow-sm"
                } ${t.color}`}
              >
                <span className={`w-2 h-2 rounded-full ${t.dot}`} />
                <span className="material-symbols-outlined text-[13px]">{t.icon}</span>
                {t.label}
                <span className="font-black ml-0.5">({typeCounts[t.value]})</span>
              </button>
            ))}
          </div>
        )}

        {/* Search + Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
              <span className="material-symbols-outlined text-[20px]">search</span>
            </span>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, description or tag…"
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-[14px] font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary/40 outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-700"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto">
            <button
              onClick={() => setFilterType("")}
              className={`px-4 py-2 rounded-xl text-[12px] font-bold shrink-0 transition-all ${!filterType ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"}`}
            >
              All Types
            </button>
            {TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setFilterType(filterType === t.value ? "" : t.value)}
                className={`px-3 py-2 rounded-xl text-[12px] font-bold shrink-0 flex items-center gap-1.5 transition-all ${
                  filterType === t.value ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                <span className="material-symbols-outlined text-[13px]">{t.icon}</span> {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Reports Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => <div key={i} className="h-52 bg-white rounded-2xl animate-pulse border border-slate-100" />)}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="bg-white rounded-[2rem] p-12 text-center border border-outline-variant/10 shadow-sm">
            <span className="material-symbols-outlined text-[64px] text-slate-200 block mb-4">
              {searchQuery ? "search_off" : "folder_open"}
            </span>
            <h3 className="text-xl font-bold text-slate-700 mb-2">
              {searchQuery ? "No Matching Reports" : "No Reports Yet"}
            </h3>
            <p className="text-slate-400 mb-6 max-w-md mx-auto">
              {searchQuery
                ? `No reports matching "${searchQuery}". Try a different search term.`
                : activePet
                ? `Upload medical records for ${activePet.name}`
                : "Select a pet and upload reports"}
            </p>
            {searchQuery ? (
              <button onClick={() => setSearchQuery("")} className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim transition-all">
                Clear Search
              </button>
            ) : (
              <button onClick={() => setShowUpload(true)} className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim transition-all">
                Upload First Report
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => {
              const typeInfo = getTypeInfo(report.type);
              return (
                <div key={report._id} className="bg-white rounded-2xl overflow-hidden border border-slate-100 hover:shadow-lg transition-all duration-300 group flex flex-col">
                  {/* Preview thumbnail */}
                  <div
                    className="h-40 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center relative overflow-hidden cursor-pointer"
                    onClick={() => setPreviewReport(report)}
                    title="Click to preview"
                  >
                    {isImage(report) ? (
                      <img
                        src={fileUrl(report)}
                        alt={report.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <span className="material-symbols-outlined text-[52px] text-slate-300">
                          {isPdf(report) ? "picture_as_pdf" : "description"}
                        </span>
                        <span className="text-[11px] font-bold text-slate-400 uppercase">
                          {report.fileName?.split(".").pop()}
                        </span>
                      </div>
                    )}
                    {/* Type badge */}
                    <div className={`absolute top-3 left-3 ${typeInfo.color} px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1`}>
                      <span className="material-symbols-outlined text-[12px]">{typeInfo.icon}</span> {typeInfo.label}
                    </div>
                    {/* Preview overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-full p-2 shadow-lg">
                        <span className="material-symbols-outlined text-slate-700 text-[20px]">visibility</span>
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-5 flex-1 flex flex-col">
                    <h4 className="font-bold text-slate-800 mb-1 truncate text-[15px]">{report.title}</h4>
                    {report.description && (
                      <p className="text-[12px] text-slate-500 line-clamp-2 mb-2">{report.description}</p>
                    )}
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 mb-3">
                      <span>{formatSize(report.fileSize)}</span>
                      <span>•</span>
                      <span>{new Date(report.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </div>
                    {report.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {report.tags.map((tag, i) => (
                          <span key={i} className="px-2 py-0.5 bg-primary/10 text-primary-dim rounded text-[10px] font-bold">{tag}</span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 mt-auto">
                      <button
                        onClick={() => setPreviewReport(report)}
                        className="flex-1 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[12px] font-bold text-slate-600 flex items-center justify-center gap-1 hover:bg-slate-100 transition-all"
                      >
                        <span className="material-symbols-outlined text-[14px]">visibility</span> View
                      </button>
                      <a
                        href={fileUrl(report)}
                        download={report.fileName}
                        className="flex-1 py-2 bg-primary text-white rounded-xl text-[12px] font-bold flex items-center justify-center gap-1 hover:bg-primary-dim transition-all"
                      >
                        <span className="material-symbols-outlined text-[14px]">download</span> Download
                      </a>
                      <button
                        onClick={() => handleDelete(report._id)}
                        className="py-2 px-3 bg-red-50 border border-red-100 rounded-xl text-error hover:bg-red-100 transition-all"
                        title="Delete report"
                      >
                        <span className="material-symbols-outlined text-[14px]">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewReport && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setPreviewReport(null)}>
          <div className="bg-white rounded-[2rem] w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-slate-100 shrink-0">
              <div>
                <h3 className="font-bold text-slate-800 text-[16px]">{previewReport.title}</h3>
                <p className="text-[12px] text-slate-500 mt-0.5">
                  {formatSize(previewReport.fileSize)} · {new Date(previewReport.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={fileUrl(previewReport)}
                  download={previewReport.fileName}
                  className="px-4 py-2 bg-primary text-white rounded-xl text-[12px] font-bold flex items-center gap-1.5 hover:bg-primary-dim"
                >
                  <span className="material-symbols-outlined text-[14px]">download</span> Download
                </a>
                <button onClick={() => setPreviewReport(null)} className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200">
                  <span className="material-symbols-outlined text-slate-600">close</span>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-2 min-h-[400px]">
              {isImage(previewReport) ? (
                <img src={fileUrl(previewReport)} alt={previewReport.title} className="w-full h-auto max-h-[70vh] object-contain rounded-xl" />
              ) : isPdf(previewReport) ? (
                <embed src={fileUrl(previewReport)} type="application/pdf" className="w-full h-[60vh] rounded-xl" />
              ) : (
                <div className="flex flex-col items-center justify-center h-64 gap-4">
                  <span className="material-symbols-outlined text-[64px] text-slate-300">description</span>
                  <p className="text-slate-500 font-medium">Preview not available for this file type.</p>
                  <a href={fileUrl(previewReport)} download={previewReport.fileName} className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim">
                    Download to View
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-8 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold font-headline text-slate-800">Upload Report</h2>
              <button onClick={() => { setShowUpload(false); setSelectedFile(null); }} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200">
                <span className="material-symbols-outlined text-slate-600">close</span>
              </button>
            </div>
            <form onSubmit={handleUpload} className="space-y-4">
              {/* Drop Zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                  dragActive ? "border-primary bg-primary/5" : selectedFile ? "border-green-400 bg-green-50" : "border-slate-200 hover:border-primary/50 hover:bg-slate-50"
                }`}
              >
                <input ref={fileRef} type="file" className="hidden" accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx" onChange={(e) => setSelectedFile(e.target.files[0])} />
                {selectedFile ? (
                  <div className="flex items-center gap-3 justify-center">
                    <span className="material-symbols-outlined text-green-600 text-[28px]">check_circle</span>
                    <div className="text-left">
                      <p className="font-bold text-slate-800 text-sm">{selectedFile.name}</p>
                      <p className="text-[11px] text-slate-500">{formatSize(selectedFile.size)}</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[40px] text-slate-300 block mb-2">cloud_upload</span>
                    <p className="font-bold text-slate-600 text-sm">Drop file here or click to upload</p>
                    <p className="text-[11px] text-slate-400 mt-1">JPG, PNG, PDF, DOC — Max 10MB</p>
                  </>
                )}
              </div>

              <div>
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Title</label>
                <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. Annual Vaccination Record" value={uploadForm.title} onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })} />
              </div>
              <div>
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Type</label>
                <select className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" value={uploadForm.type} onChange={(e) => setUploadForm({ ...uploadForm, type: e.target.value })}>
                  {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Description</label>
                <textarea className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 resize-none" rows={2} placeholder="Optional notes…" value={uploadForm.description} onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })} />
              </div>
              <div>
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Tags (comma-separated)</label>
                <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="e.g. Vaccination, Rabies, 2026" value={uploadForm.tags} onChange={(e) => setUploadForm({ ...uploadForm, tags: e.target.value })} />
              </div>
              <button type="submit" disabled={!selectedFile || uploading} className="w-full py-4 bg-primary text-white rounded-xl font-bold text-[15px] hover:bg-primary-dim transition-all shadow-md disabled:opacity-50">
                {uploading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Uploading…
                  </span>
                ) : "Upload Report"}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
