import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, registerUser, getApiErrorMessage } from "../lib/api";
import { CARETAKER_SPECIALIZATIONS } from "../lib/caretakerSpecializations";
import { useGeolocation } from "../hooks/useGeolocation";
import signupImage from "../../images/signup.png";

const roles = [
  { id: "owner", label: "Pet Owner", icon: "pets" },
  { id: "vet", label: "Veterinarian", icon: "stethoscope" },
  { id: "caretaker", label: "Caretaker", icon: "heart_check" },
];

export default function AuthPage() {
  const [selectedRole, setSelectedRole] = useState("owner");
  const [isLogin, setIsLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name:"",email:"",password:"",phone:"",specialization:"",yearsExperience:"",hourlyRate:"",bio:"",city:"" });
  const [caretakerServices, setCaretakerServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const geo = useGeolocation({ autoDetect: true });

  useEffect(() => {
    try {
      const stored = localStorage.getItem("petconnect_user");
      if (stored) {
        const d = JSON.parse(stored);
        navigate(d.role === "vet" ? "/vet" : d.role === "caretaker" ? "/caretaker" : "/pet-owner", { replace: true });
      }
    } catch (e) { console.error(e); }
  }, [navigate]);

  useEffect(() => {
    if (geo.city && !form.city) {
      setForm(prev => ({ ...prev, city: geo.city }));
    }
  }, [form.city, geo.city]);

  const handleInputChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }
    setLoading(true); setError("");
    try {
      let data;
      // If user manually changed the city, don't send the auto-detected coordinates
      const loc = (geo.hasLocation && form.city === geo.city)
        ? { latitude: geo.latitude, longitude: geo.longitude } 
        : {};

      if (isLogin) {
        data = await loginUser(form.email, form.password, loc);
      } else {
        const extra = { ...loc };
        if (form.city) extra.city = form.city;
        if (selectedRole === "vet") { extra.specialization=form.specialization; extra.yearsExperience=Number(form.yearsExperience)||0; extra.hourlyRate=Number(form.hourlyRate)||0; extra.phone=form.phone; extra.bio=form.bio; }
        else if (selectedRole === "caretaker") {
          extra.bio=form.bio; extra.phone=form.phone;
          extra.yearsExperience=Number(form.yearsExperience)||0;
          extra.hourlyRate=Number(form.hourlyRate)||0;
          extra.services = caretakerServices;
        }
        else { extra.phone = form.phone; }
        data = await registerUser(form.name, form.email, form.password, selectedRole, extra);
      }
      localStorage.setItem("petconnect_token", data.token);
      localStorage.setItem("petconnect_user", JSON.stringify(data));
      navigate(data.role === "vet" ? "/vet" : data.role === "caretaker" ? "/caretaker" : "/pet-owner");
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
    finally { setLoading(false); }
  };

  const inputCls = "w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all text-[13px] text-slate-700 placeholder:text-slate-400 font-medium outline-none shadow-sm";
  const iconCls = "absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 pointer-events-none";

  return (
    <div className="min-h-[100dvh] w-full bg-background font-body text-on-surface overflow-x-hidden md:h-screen md:overflow-hidden selection:bg-primary-container selection:text-on-primary-container flex">
      <section className="hidden md:flex md:w-[45%] relative flex-col justify-between p-8 xl:p-10 bg-gradient-to-br from-primary-container/30 via-surface-container-low to-secondary-container/20 overflow-hidden shadow-2xl z-10">
        <div className="z-10"><Link className="text-3xl font-black text-primary tracking-tight font-headline hover:opacity-80 transition" to="/">PetConnect</Link></div>
        <div className="relative flex-1 flex items-center justify-center my-6">
          <div className="absolute w-[400px] h-[400px] bg-primary/10 rounded-full blur-3xl -top-10 -left-10" />
          <div className="absolute w-[300px] h-[300px] bg-tertiary/10 rounded-full blur-3xl -bottom-10 -right-10" />
          <div className="relative z-10 w-full max-w-sm flex justify-center">
            <img alt="Signup" className="rounded-[2.5rem] shadow-2xl w-[85%] object-cover transform hover:scale-105 transition-transform duration-700 hover:-translate-y-2" src={signupImage}
              onError={(e)=>{e.target.onerror=null;e.target.src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=600&auto=format&fit=crop";}} />
          </div>
        </div>
        <div className="z-10"><p className="text-xs text-slate-600 max-w-xs font-medium leading-relaxed bg-white/50 backdrop-blur-md p-4 rounded-xl border border-white">"Every wag, every purr, every bond matters in our digital sanctuary."</p></div>
      </section>

      <section className="w-full md:w-[55%] flex items-center justify-center p-4 sm:p-6 bg-surface min-h-[100dvh] md:h-full md:min-h-0 overflow-y-auto">
        <div className="w-full max-w-md my-auto py-5 sm:py-6">
          <div className="md:hidden mb-4 text-center"><Link className="text-[2rem] font-black text-primary font-headline" to="/">PetConnect</Link></div>

          <div className="mb-4 flex rounded-xl bg-slate-100 p-1 shadow-inner">
            <button onClick={()=>setIsLogin(false)} className={`flex-1 rounded-lg py-2 text-[13px] font-bold transition-all duration-300 ${!isLogin?"bg-white shadow-md text-primary":"text-slate-500 hover:text-slate-700"}`} type="button">Create Account</button>
            <button onClick={()=>setIsLogin(true)} className={`flex-1 rounded-lg py-2 text-[13px] font-bold transition-all duration-300 ${isLogin?"bg-white shadow-md text-primary":"text-slate-500 hover:text-slate-700"}`} type="button">Sign In</button>
          </div>

          <div className="mb-3 text-center md:text-left">
            <h1 className="text-2xl font-extrabold text-slate-800 font-headline tracking-tight mb-1">{isLogin?"Welcome Back":"Join PetConnect"}</h1>
            <p className="text-[12px] text-slate-500 font-medium">{isLogin?"Sign in to your sanctuary.":"Step into the sanctuary of modern pet care."}</p>
          </div>

          <div className={`mb-3 flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-bold border ${geo.hasLocation?"bg-emerald-50 border-emerald-200 text-emerald-700":geo.loading?"bg-blue-50 border-blue-200 text-blue-700":"bg-amber-50 border-amber-200 text-amber-700"}`}>
            <span className="material-symbols-outlined text-[14px]">{geo.hasLocation?"my_location":geo.loading?"sync":"location_off"}</span>
            {geo.loading&&"Detecting your location..."}
            {geo.hasLocation && `Location detected ${geo.city ? `(${geo.city})` : `(${geo.latitude?.toFixed(2)}, ${geo.longitude?.toFixed(2)})`}`}
            {!geo.loading&&!geo.hasLocation&&<>Location unavailable — <button type="button" onClick={geo.detect} className="underline font-black hover:text-amber-900">Retry</button></>}
          </div>

          <form className="space-y-3" onSubmit={handleSubmit}>
            {!isLogin&&<>
              <div className="mb-2 bg-white p-3 rounded-[1.2rem] shadow-sm border border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">I am a...</p>
                <div className="grid grid-cols-3 gap-2">
                  {roles.map((role)=>{const a=selectedRole===role.id;return(
                    <button key={role.id} type="button" onClick={()=>setSelectedRole(role.id)} className={`flex flex-col items-center justify-center py-2 px-1 rounded-[1rem] border-2 transition-all duration-300 ${a?"border-primary bg-primary/5 shadow-[0_4px_15px_rgba(0,107,100,0.08)] -translate-y-0.5":"border-slate-100 bg-slate-50 hover:bg-slate-100 hover:border-slate-200"}`}>
                      <span className={`material-symbols-outlined text-xl mb-1 ${a?"text-primary":"text-slate-400"}`}>{role.icon}</span>
                      <span className={`text-[9px] font-bold tracking-tight ${a?"text-primary":"text-slate-500"}`}>{role.label}</span>
                    </button>);})}
                </div>
              </div>
              <div className="relative"><span className={iconCls}><span className="material-symbols-outlined text-[18px]">person</span></span><input name="name" value={form.name} onChange={handleInputChange} className={inputCls} placeholder="Full Name" required /></div>
              <div className="relative"><span className={iconCls}><span className="material-symbols-outlined text-[18px]">phone</span></span><input name="phone" value={form.phone} onChange={handleInputChange} className={inputCls} placeholder="Phone Number (optional)" type="tel" /></div>
              <div className="relative"><span className={iconCls}><span className="material-symbols-outlined text-[18px]">location_city</span></span><input name="city" value={form.city} onChange={handleInputChange} className={inputCls} placeholder="City (auto-detected or enter manually)" /></div>
              {(selectedRole==="vet"||selectedRole==="caretaker")&&<>
                {selectedRole==="vet"&&<div className="relative"><span className={iconCls}><span className="material-symbols-outlined text-[18px]">stethoscope</span></span><input name="specialization" value={form.specialization} onChange={handleInputChange} className={inputCls} placeholder="Specialization" /></div>}
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative"><span className={iconCls}><span className="material-symbols-outlined text-[18px]">schedule</span></span><input name="yearsExperience" value={form.yearsExperience} onChange={handleInputChange} className={inputCls} placeholder="Years Exp." type="number" min="0" /></div>
                  <div className="relative"><span className={iconCls}><span className="material-symbols-outlined text-[18px]">payments</span></span><input name="hourlyRate" value={form.hourlyRate} onChange={handleInputChange} className={inputCls} placeholder="Rate $/hr" type="number" min="0" /></div>
                </div>
                {selectedRole==="caretaker"&&(
                  <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Your expertise (select all that apply)</p>
                    {CARETAKER_SPECIALIZATIONS.map((spec)=>(
                      <label key={spec.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input type="checkbox" checked={caretakerServices.includes(spec.id)} onChange={()=>setCaretakerServices(prev=>prev.includes(spec.id)?prev.filter(id=>id!==spec.id):[...prev,spec.id])} className="w-4 h-4 accent-primary" />
                        <span className="material-symbols-outlined text-[18px] text-primary">{spec.icon}</span>
                        <span className="text-[13px] font-semibold text-slate-700">{spec.label}</span>
                      </label>
                    ))}
                  </div>
                )}
                <textarea name="bio" value={form.bio} onChange={handleInputChange} className="w-full pl-4 pr-4 py-3 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary/50 text-[13px] text-slate-700 placeholder:text-slate-400 font-medium outline-none shadow-sm resize-none" placeholder="Short bio..." rows={2} />
              </>}
            </>}
            <div className="relative"><span className={iconCls}><span className="material-symbols-outlined text-[18px]">mail</span></span><input name="email" value={form.email} onChange={handleInputChange} className={inputCls} placeholder="Email Address" type="email" required /></div>
            <div className="relative"><span className={iconCls}><span className="material-symbols-outlined text-[18px]">lock</span></span><input name="password" value={form.password} onChange={handleInputChange} className={`${inputCls} !pr-10`} placeholder="Password" type={showPassword?"text":"password"} required /><button className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors flex items-center" type="button" onClick={()=>setShowPassword(!showPassword)}><span className="material-symbols-outlined text-[18px]">{showPassword?"visibility_off":"visibility"}</span></button></div>
            {error&&<div className="text-red-500 text-[11px] font-bold px-1 bg-red-50 py-2 rounded-lg border border-red-100">{error}</div>}
            {isLogin&&<div className="flex justify-end px-1 mt-1"><span className="text-[10px] font-black text-primary hover:text-primary-dim uppercase tracking-widest transition-colors cursor-pointer">Forgot password?</span></div>}
            <div className="pt-2"><button disabled={loading} className="w-full py-3 px-6 bg-slate-900 text-white rounded-xl font-bold text-[13px] shadow-[0_4px_10px_rgba(0,0,0,0.1)] hover:bg-primary transition-all duration-300 hover:shadow-primary/30 active:scale-95 flex justify-center items-center gap-2 group disabled:opacity-50" type="submit">
              {loading?<span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Please wait...</span>:<>{isLogin?"Sign In":"Create Account"}<span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span></>}
            </button></div>
          </form>
          <p className="mt-4 text-[10px] text-center text-slate-500 leading-relaxed font-medium">By continuing, you agree to PetConnect's <br /><Link className="text-primary hover:underline" to="/">Terms of Service</Link> and <Link className="text-primary hover:underline" to="/">Privacy Policy</Link>.</p>
        </div>
      </section>
    </div>
  );
}
