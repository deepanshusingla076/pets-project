import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Sidebar() {
  const location = useLocation();
  const path = location.pathname;
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("petconnect_user");
      if (stored) setUser(JSON.parse(stored));
    } catch (err) { console.error(err); }
  }, []);

  const isVetOrCaretaker = user?.role === "vet" || user?.role === "caretaker";

  const dashboardPath = user?.role === "vet" ? "/vet" : user?.role === "caretaker" ? "/caretaker" : "/pet-owner";

  const links = [
    { name: "Dashboard", path: dashboardPath, icon: "dashboard" },
    ...(isVetOrCaretaker
      ? []
      : [{ name: "My Pets", path: "/pet-profile", icon: "pets" }]
    ),
    ...(!isVetOrCaretaker ? [{ name: "Marketplace", path: "/marketplace", icon: "storefront" }] : []),
    ...(isVetOrCaretaker
      ? []
      : [
          { name: "Book Service", path: "/book", icon: "calendar_month" },
          { name: "My Bookings", path: "/my-bookings", icon: "event_note" }
        ]
    ),
    { name: "Community", path: "/community", icon: "groups" },
    { name: "Emergency", path: "/emergency", icon: "emergency" },
    { name: "Settings", path: "/settings", icon: "settings" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("petconnect_token");
    localStorage.removeItem("petconnect_user");
    window.location.href = "/auth";
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-slate-200/50 bg-slate-50 flex-col py-8 space-y-2 z-50 hidden md:flex">
      <div className="px-8 mb-10">
        <Link to="/" className="text-2xl font-black text-primary font-headline hover:opacity-80 transition-opacity tracking-tight">PetConnect</Link>
        <p className="text-xs font-semibold text-slate-400 tracking-wider mt-1 uppercase">The Digital Sanctuary</p>
      </div>
      <nav className="flex-1 space-y-1">
        {links.map((link) => {
          const isActive = path === link.path || (link.path !== "/pet-owner" && link.path !== "/vet" && link.path !== "/caretaker" && path.startsWith(link.path));
          return (
            <Link
              key={link.name}
              to={link.path}
              className={`flex items-center space-x-3 py-3 pl-10 font-['Plus_Jakarta_Sans'] font-semibold text-[15px] transition-transform duration-200 ${
                isActive
                  ? "text-primary bg-white rounded-l-full ml-4 pl-6 shadow-sm border border-slate-100 translate-x-1"
                  : "text-slate-400 hover:text-primary hover:translate-x-1"
              }`}
            >
              <span className="material-symbols-outlined" style={isActive ? {fontVariationSettings: "'FILL' 1"} : {}}>{link.icon}</span>
              <span>{link.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* New Appointment / Book Service CTA */}
      <div className="px-6 mt-6">
        {!isVetOrCaretaker ? (
          <Link to="/book" className="w-full flex justify-center py-4 bg-primary text-on-primary rounded-[1.25rem] font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all text-[15px]">
            New Appointment
          </Link>
        ) : (
          <div className="bg-primary-container/30 rounded-[1.25rem] p-4 text-center">
            <p className="text-[12px] font-bold text-primary mb-1">Your profile is live!</p>
            <p className="text-[11px] text-slate-500">Pet owners can find and book you.</p>
          </div>
        )}
      </div>

      {/* User info + logout */}
      <div className="pt-6 border-t border-slate-200/50 mt-auto px-4 space-y-1">
        {user && (
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0">
              {(user?.name || "?").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-[13px] text-slate-800 truncate">{user.name}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold capitalize">{user.role}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full text-slate-400 py-3 pl-6 hover:text-error flex items-center space-x-3 transition-colors bg-transparent border-none outline-none"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="font-['Plus_Jakarta_Sans'] font-semibold text-[15px]">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
