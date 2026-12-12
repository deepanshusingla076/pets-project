import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { getMe, updateMe } from "../lib/api";
import { CARETAKER_SPECIALIZATIONS, getCaretakerSpecLabel } from "../lib/caretakerSpecializations";

export default function SettingsPage() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", bio: "", specialization: "", yearsExperience: "", hourlyRate: "" });
  const [caretakerServices, setCaretakerServices] = useState([]);
  const [pwForm, setPwForm] = useState({ current: "", newPw: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [saveErr, setSaveErr] = useState("");
  const [activeTab, setActiveTab] = useState("profile");
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("petconnect_user");
    if (!stored) { navigate('/auth'); return; }
    const u = JSON.parse(stored);
    setUser(u);
    setForm({
      name: u.name || "",
      email: u.email || "",
      phone: u.phone || "",
      address: u.address || "",
      bio: u.bio || "",
      specialization: u.specialization || "",
      yearsExperience: u.yearsExperience || "",
      hourlyRate: u.hourlyRate || "",
    });
    setCaretakerServices(Array.isArray(u.services) ? u.services : []);

    getMe().then(freshUser => {
      setUser(freshUser);
      setForm({
        name: freshUser.name || "",
        email: freshUser.email || "",
        phone: freshUser.phone || "",
        address: freshUser.address || "",
        bio: freshUser.bio || "",
        specialization: freshUser.specialization || "",
        yearsExperience: freshUser.yearsExperience || "",
        hourlyRate: freshUser.hourlyRate || "",
      });
      setCaretakerServices(Array.isArray(freshUser.services) ? freshUser.services : []);
    }).catch(console.error);
  }, [navigate]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSaveMsg("");
    setSaveErr("");
    try {
      const updates = {
        name: form.name,
        phone: form.phone,
        address: form.address,
        bio: form.bio,
      };
      if (user?.role === "vet") {
        updates.specialization = form.specialization;
        updates.yearsExperience = Number(form.yearsExperience) || 0;
        updates.hourlyRate = Number(form.hourlyRate) || 0;
      }
      if (user?.role === "caretaker") {
        updates.yearsExperience = Number(form.yearsExperience) || 0;
        updates.hourlyRate = Number(form.hourlyRate) || 0;
        updates.services = caretakerServices;
      }
      const updated = await updateMe(updates);
      // Update localStorage
      const stored = JSON.parse(localStorage.getItem("petconnect_user") || "{}");
      const merged = { ...stored, ...updated };
      localStorage.setItem("petconnect_user", JSON.stringify(merged));
      setUser(merged);
      setSaveMsg("✅ Profile saved successfully!");
    } catch (err) {
      setSaveErr(err.message || "Failed to save. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("petconnect_token");
    localStorage.removeItem("petconnect_user");
    navigate("/auth");
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })
    : "Recently";

  const roleLabel = user?.role === "vet" ? "Veterinarian" : user?.role === "caretaker" ? "Caretaker" : "Pet Owner";

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="w-20 h-20 rounded-3xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30 text-white font-black text-3xl">
            {user?.name?.charAt(0).toUpperCase() || "?"}
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 font-headline">{user?.name || "Loading..."}</h1>
            <p className="text-slate-500 font-medium mt-1">{roleLabel} · Member since {memberSince}</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-6 border-b border-slate-200 mb-8 overflow-x-auto">
          {[
            { id: "profile", label: "Profile", icon: "person" },
            { id: "notifications", label: "Notifications", icon: "notifications" },
            { id: "security", label: "Security", icon: "lock" },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-4 text-[14px] font-bold transition-all whitespace-nowrap border-b-2 ${activeTab === tab.id ? "text-primary border-primary" : "text-slate-400 border-transparent hover:text-slate-700 hover:border-slate-200"}`}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <form onSubmit={handleSave} className="space-y-8">
            {/* Basic Info */}
            <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
              <h2 className="text-xl font-extrabold text-slate-800 font-headline mb-6">Personal Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">Full Name</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">Email Address</label>
                  <input className="w-full bg-slate-100 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium text-slate-500 cursor-not-allowed" value={form.email} readOnly title="Email cannot be changed" />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">Phone Number</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+1 (555) 000-0000" />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">Address / Location</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all" value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="e.g. San Francisco, CA" />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">Bio</label>
                  <textarea className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all resize-none" rows="3" value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} placeholder="Tell others about yourself..." />
                </div>
              </div>
            </div>

            {/* Provider-specific fields */}
            {(user?.role === "vet" || user?.role === "caretaker") && (
              <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
                <h2 className="text-xl font-extrabold text-slate-800 font-headline mb-6">Professional Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {user?.role === "vet" && (
                    <div className="md:col-span-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">Specialization</label>
                      <input className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all" value={form.specialization} onChange={e => setForm({...form, specialization: e.target.value})} placeholder="e.g. Small Animals, Surgery, Orthopedics" />
                    </div>
                  )}
                  {user?.role === "caretaker" && (
                    <div className="md:col-span-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-3">Areas of Expertise</label>
                      <div className="space-y-2">
                        {CARETAKER_SPECIALIZATIONS.map((spec) => (
                          <label key={spec.id} className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-xl cursor-pointer hover:border-primary/30 transition-all">
                            <input
                              type="checkbox"
                              checked={caretakerServices.includes(spec.id)}
                              onChange={() => setCaretakerServices((prev) =>
                                prev.includes(spec.id) ? prev.filter((id) => id !== spec.id) : [...prev, spec.id]
                              )}
                              className="w-4 h-4 accent-primary"
                            />
                            <span className="material-symbols-outlined text-primary">{spec.icon}</span>
                            <span className="font-semibold text-slate-700 text-[14px]">{spec.label}</span>
                          </label>
                        ))}
                      </div>
                      {caretakerServices.length > 0 && (
                        <p className="text-[12px] text-slate-500 mt-2">
                          Selected: {caretakerServices.map(getCaretakerSpecLabel).join(", ")}
                        </p>
                      )}
                    </div>
                  )}
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">Years of Experience</label>
                    <input type="number" min="0" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all" value={form.yearsExperience} onChange={e => setForm({...form, yearsExperience: e.target.value})} placeholder="0" />
                  </div>
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">Hourly Rate ($)</label>
                    <input type="number" min="0" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all" value={form.hourlyRate} onChange={e => setForm({...form, hourlyRate: e.target.value})} placeholder="e.g. 50" />
                  </div>
                </div>
              </div>
            )}

            {/* Account info */}
            <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
              <h2 className="text-xl font-extrabold text-slate-800 font-headline mb-6">Account Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                  <span className="material-symbols-outlined text-primary" style={{fontVariationSettings: "'FILL' 1"}}>verified</span>
                  <div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Account Type</p>
                    <p className="font-bold text-slate-800 mt-0.5">{roleLabel}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                  <span className="material-symbols-outlined text-primary" style={{fontVariationSettings: "'FILL' 1"}}>calendar_today</span>
                  <div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Member Since</p>
                    <p className="font-bold text-slate-800 mt-0.5">{memberSince}</p>
                  </div>
                </div>
              </div>
            </div>

            {saveMsg && <p className="text-green-600 font-bold text-sm">{saveMsg}</p>}
            {saveErr && <p className="text-red-500 font-bold text-sm">{saveErr}</p>}

            <div className="flex flex-col sm:flex-row gap-4">
              <button type="submit" disabled={loading} className="flex-1 py-4 bg-primary text-white rounded-xl font-bold text-[15px] hover:bg-primary-dim transition-all shadow-md hover:shadow-lg disabled:opacity-50">
                {loading ? "Saving..." : "Save Changes"}
              </button>
              <button type="button" onClick={handleLogout} className="flex items-center justify-center gap-2 px-6 py-4 bg-white border-2 border-red-100 text-error rounded-xl font-bold hover:bg-red-50 transition-all">
                <span className="material-symbols-outlined text-[18px]">logout</span> Sign Out
              </button>
            </div>
          </form>
        )}

        {/* Notifications Tab */}
        {activeTab === "notifications" && (
          <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10 space-y-6">
            <h2 className="text-xl font-extrabold text-slate-800 font-headline mb-6">Notification Preferences</h2>
            {[
              { id: "appt", label: "Appointment Reminders", sub: "Notify 24 hours before scheduled visits" },
              { id: "msg", label: "New Messages", sub: "When someone sends you a message" },
              { id: "promo", label: "Offers & Updates", sub: "Special offers and platform updates" },
            ].map(item => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-4 border-b border-slate-100 last:border-0">
                <div>
                  <p className="font-bold text-slate-800">{item.label}</p>
                  <p className="text-sm text-slate-400 mt-0.5">{item.sub}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-slate-200 rounded-full peer-checked:bg-primary transition-all after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5 shadow-inner"></div>
                </label>
              </div>
            ))}
          </div>
        )}

        {/* Security Tab */}
        {activeTab === "security" && (
          <div className="space-y-6">
            <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-outline-variant/10">
              <h2 className="text-xl font-extrabold text-slate-800 font-headline mb-6">Change Password</h2>
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">Current Password</label>
                  <input type="password" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="Enter current password" value={pwForm.current} onChange={e => setPwForm({...pwForm, current: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">New Password</label>
                  <input type="password" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="At least 6 characters" value={pwForm.newPw} onChange={e => setPwForm({...pwForm, newPw: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">Confirm New Password</label>
                  <input type="password" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-[14px] font-medium outline-none focus:ring-2 focus:ring-primary/20" placeholder="Repeat new password" value={pwForm.confirm} onChange={e => setPwForm({...pwForm, confirm: e.target.value})} />
                </div>
                <button className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-primary transition-all shadow-md mt-2">
                  Update Password
                </button>
              </div>
            </div>

            <div className="bg-red-50 p-6 md:p-8 rounded-[2rem] border border-red-100">
              <h2 className="text-xl font-extrabold text-red-800 font-headline mb-2">Danger Zone</h2>
              <p className="text-red-600 text-sm mb-4">Once you delete your account, all your data will be permanently removed.</p>
              <button className="px-6 py-3 bg-white text-error border-2 border-red-200 rounded-xl font-bold hover:bg-red-50 transition-all text-[14px]">
                Delete Account
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
