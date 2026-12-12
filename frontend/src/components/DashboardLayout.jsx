import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import TopNav from "./TopNav";
import { Link } from "react-router-dom";

export default function DashboardLayout({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("petconnect_user");
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch(err) {
      console.error(err);
    }
  }, []);

  const dashboardPath = user?.role === "vet" ? "/vet" : user?.role === "caretaker" ? "/caretaker" : "/pet-owner";
  const isProvider = user?.role === "vet" || user?.role === "caretaker";

  return (
    <div className="bg-surface text-on-surface min-h-screen min-h-[100dvh] selection:bg-primary-container selection:text-on-primary-container font-body flex overflow-hidden">
      <Sidebar />
      <div className="md:ml-64 flex-1 flex flex-col h-screen h-[100dvh] min-w-0 overflow-hidden relative w-full">
        <TopNav user={user} />
        
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0 relative">
           {children}
        </div>
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 h-[calc(4rem+env(safe-area-inset-bottom))] bg-white shadow-[0_-10px_20px_rgba(0,0,0,0.05)] z-50 flex items-center justify-around px-4 pb-[env(safe-area-inset-bottom)] border-t border-slate-100">
        <Link to={dashboardPath} className="flex flex-col items-center text-primary group">
          <span className="material-symbols-outlined text-[24px]" style={{fontVariationSettings: "'FILL' 1"}}>dashboard</span>
          <span className="text-[10px] font-bold mt-1">Home</span>
        </Link>
        {!isProvider && (
          <Link to="/pet-profile" className="flex flex-col items-center text-slate-400 hover:text-slate-600 transition-colors group">
            <span className="material-symbols-outlined text-[24px] group-hover:-translate-y-0.5 transition-transform">pets</span>
            <span className="text-[10px] font-bold mt-1">Pets</span>
          </Link>
        )}
        {!isProvider ? (
          <Link to="/book" className="w-14 h-14 -mt-8 bg-primary rounded-full shadow-lg shadow-primary/30 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-all border-4 border-[#f7fafc]">
            <span className="material-symbols-outlined text-[28px]">add</span>
          </Link>
        ) : (
          <Link to="/settings" className="w-14 h-14 -mt-8 bg-primary rounded-full shadow-lg shadow-primary/30 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-all border-4 border-[#f7fafc]">
            <span className="material-symbols-outlined text-[28px]">manage_accounts</span>
          </Link>
        )}
        {!isProvider ? (
          <Link to="/marketplace" className="flex flex-col items-center text-slate-400 hover:text-slate-600 transition-colors group">
            <span className="material-symbols-outlined text-[24px] group-hover:-translate-y-0.5 transition-transform">storefront</span>
            <span className="text-[10px] font-bold mt-1">Find</span>
          </Link>
        ) : (
          <Link to="/community" className="flex flex-col items-center text-slate-400 hover:text-slate-600 transition-colors group">
            <span className="material-symbols-outlined text-[24px] group-hover:-translate-y-0.5 transition-transform">groups</span>
            <span className="text-[10px] font-bold mt-1">Community</span>
          </Link>
        )}
        <Link to="/settings" className="flex flex-col items-center text-slate-400 hover:text-slate-600 transition-colors group">
          <span className="material-symbols-outlined text-[24px] group-hover:-translate-y-0.5 transition-transform">person</span>
          <span className="text-[10px] font-bold mt-1">Profile</span>
        </Link>
      </div>
    </div>
  );
}
