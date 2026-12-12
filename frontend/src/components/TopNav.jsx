import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useGeolocation } from "../hooks/useGeolocation";
import { getMyBookings } from "../lib/api";

export default function TopNav({ user }) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const profileRef = useRef(null);
  const notificationRef = useRef(null);
  const helpRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const geo = useGeolocation({ autoDetect: true });
  const readKey = user?._id ? `petconnect_read_notifications_${user._id}` : "petconnect_read_notifications";

  const searchPlaceholder = (() => {
    if (location.pathname.startsWith("/emergency")) return "Search for specialists, clinics...";
    if (location.pathname.startsWith("/community")) return "Search conversations...";
    if (location.pathname.startsWith("/marketplace")) return "Search products and services...";
    return "Search for vets, products, or tips...";
  })();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (helpRef.current && !helpRef.current.contains(event.target)) {
        setShowHelp(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    async function loadNotifications() {
      if (!localStorage.getItem("petconnect_token")) return;
      setNotificationsLoading(true);
      try {
        const bookings = await getMyBookings();
        const now = new Date();
        const items = (Array.isArray(bookings) ? bookings : [])
          .map((booking) => {
            const date = booking?.date ? new Date(booking.date) : null;
            if (!date || Number.isNaN(date.getTime()) || date < now) return null;
            return {
              id: `booking_${booking._id}`,
              title: "Upcoming Appointment",
              text: `${booking.petName || "Your pet"} has ${booking.serviceName || "a service"}${booking.timeSlot ? ` at ${booking.timeSlot}` : ""}.`,
              date,
            };
          })
          .filter(Boolean)
          .sort((a, b) => a.date - b.date)
          .slice(0, 10);
        setNotifications(items);

        const stored = localStorage.getItem(readKey);
        const readIds = new Set(stored ? JSON.parse(stored) : []);
        setUnreadCount(items.filter((item) => !readIds.has(item.id)).length);
      } catch (error) {
        console.error("Failed to load notifications:", error);
        setNotifications([]);
        setUnreadCount(0);
      } finally {
        setNotificationsLoading(false);
      }
    }
    loadNotifications();
  }, [readKey]);

  const markAllRead = () => {
    const ids = notifications.map((item) => item.id);
    localStorage.setItem(readKey, JSON.stringify(ids));
    setUnreadCount(0);
  };

  const formatTime = (date) => {
    const d = new Date(date);
    const diffMs = d.getTime() - Date.now();
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    if (diffHours <= 0) return "Soon";
    if (diffHours < 24) return `in ${diffHours} hr`;
    const diffDays = Math.round(diffHours / 24);
    return `in ${diffDays} day${diffDays > 1 ? "s" : ""}`;
  };

  const handleLogout = () => {
    localStorage.removeItem("petconnect_token");
    localStorage.removeItem("petconnect_user");
    navigate("/auth");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg flex justify-between items-center px-4 md:px-8 h-20 w-full shadow-[0_20px_50px_rgba(79,209,197,0.05)] border-b border-outline-variant/10">
      <div className="flex items-center space-x-4 flex-1">
        <div className="relative w-full max-w-md hidden sm:block">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <input
            className="w-full pl-[2.8rem] pr-4 py-2.5 bg-surface-container-low border border-transparent focus:border-primary/30 rounded-full focus:ring-2 focus:ring-primary/20 text-[14px] font-medium placeholder:text-slate-400 outline-none transition-all"
            placeholder={searchPlaceholder}
            type="text"
          />
        </div>
      </div>
      
      <div className="flex shrink-0 items-center gap-1 sm:gap-3 relative">
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-600 rounded-full border border-slate-100 shadow-sm text-[12px] font-medium transition-all hover:bg-slate-100">
          <span className="material-symbols-outlined text-[16px] text-primary">location_on</span>
          {geo.loading ? "Locating..." : (geo.city || (geo.hasLocation ? `${geo.latitude.toFixed(2)}, ${geo.longitude.toFixed(2)}` : "Location Off"))}
        </div>

        <div className="relative" ref={notificationRef}>
          <button onClick={() => setShowNotifications(!showNotifications)} className="relative flex h-10 w-10 shrink-0 items-center justify-center p-2 text-slate-500 hover:bg-slate-100 hover:text-primary rounded-full transition-colors duration-300 group">
            <span className="material-symbols-outlined inline-block w-6 overflow-hidden whitespace-nowrap group-hover:scale-110 transition-transform">notifications</span>
            {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full ring-2 ring-white animate-pulse"></span>}
          </button>
          
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 py-3 z-50 animate-in fade-in slide-in-from-top-4 duration-200">
              <div className="px-5 pb-3 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">Notifications</h3>
                <button onClick={markAllRead} className="text-primary text-[12px] font-bold disabled:opacity-50" disabled={notifications.length === 0 || unreadCount === 0}>Mark all read</button>
              </div>
              <div className="py-2 px-3">
                {notificationsLoading ? (
                  <p className="px-2 py-3 text-[12px] text-slate-500">Loading notifications...</p>
                ) : notifications.length === 0 ? (
                  <p className="px-2 py-3 text-[12px] text-slate-500">No new notifications.</p>
                ) : (
                  notifications.map((item) => (
                    <div key={item.id} className="p-3 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors flex gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-container/50 text-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                      </div>
                      <div>
                        <h4 className="text-[14px] font-bold text-slate-800 leading-tight mb-0.5">{item.title}</h4>
                        <p className="text-[12px] text-slate-500 leading-snug">{item.text}</p>
                        <span className="text-[10px] text-primary font-bold mt-1 block">{formatTime(item.date)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        
        <Link to="/community" className="hidden h-10 w-10 shrink-0 items-center justify-center p-2 text-slate-500 hover:bg-slate-100 hover:text-primary rounded-full transition-colors duration-300 sm:flex group">
          <span className="material-symbols-outlined inline-block w-6 overflow-hidden whitespace-nowrap group-hover:scale-110 transition-transform">chat_bubble</span>
        </Link>
        <div className="relative" ref={helpRef}>
          <button onClick={() => setShowHelp((prev) => !prev)} className="flex h-10 w-10 shrink-0 items-center justify-center p-2 text-slate-500 hover:bg-slate-100 hover:text-primary rounded-full transition-colors duration-300 group">
            <span className="material-symbols-outlined inline-block w-6 overflow-hidden whitespace-nowrap group-hover:scale-110 transition-transform">help_outline</span>
          </button>
          {showHelp && (
            <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 py-3 z-50">
              <div className="px-5 pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-800">Help Center</h3>
                <p className="text-[12px] text-slate-500 mt-1">Quick shortcuts to common actions</p>
              </div>
              <div className="p-3 space-y-1">
                <button onClick={() => { setShowHelp(false); navigate("/book"); }} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 text-[14px] text-slate-700 font-medium">Book a service</button>
                <button onClick={() => { setShowHelp(false); navigate("/community"); }} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 text-[14px] text-slate-700 font-medium">Open community chat</button>
                <button onClick={() => { setShowHelp(false); navigate("/settings"); }} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 text-[14px] text-slate-700 font-medium">Manage profile settings</button>
              </div>
            </div>
          )}
        </div>
        
        <div className="h-8 w-[1px] bg-outline-variant/30 hidden sm:block mx-1"></div>
        
        <div className="relative pl-1 sm:pl-2" ref={profileRef}>
          <div onClick={() => setShowProfileMenu(!showProfileMenu)} className="flex items-center space-x-3 cursor-pointer group">
            <div className="text-right hidden xl:block">
              <p className="text-[14px] font-bold text-slate-800 group-hover:text-primary transition-colors">{user?.name || "Welcome!"}</p>
              <p className="text-[10px] font-bold text-slate-400 tracking-tighter uppercase">{user?.role === 'vet' ? 'Veterinarian' : user?.role === 'caretaker' ? 'Caretaker' : 'Premium Member'}</p>
            </div>
            {user ? (
              <div className="h-10 w-10 shrink-0 flex items-center justify-center rounded-full bg-primary text-white font-bold text-lg ring-2 ring-transparent group-hover:ring-primary/30 transition-all shadow-sm">
                {(user?.name || "?").charAt(0).toUpperCase()}
              </div>
            ) : (
              <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200 animate-pulse"></div>
            )}
          </div>
          
          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-4 duration-200">
              <div className="px-5 py-3 border-b border-slate-100 xl:hidden">
                <p className="font-bold text-slate-800 text-[14px]">{user?.name}</p>
                <p className="text-[11px] font-bold text-slate-400 capitalize">{user?.role}</p>
              </div>
              <div className="p-2 space-y-1">
                <Link to="/settings" className="flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-slate-600 hover:text-primary hover:bg-primary-container/30 rounded-xl transition-colors">
                  <span className="material-symbols-outlined text-[18px]">person</span> My Profile
                </Link>
                <Link to="/settings" className="flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-slate-600 hover:text-primary hover:bg-primary-container/30 rounded-xl transition-colors">
                  <span className="material-symbols-outlined text-[18px]">settings</span> Settings
                </Link>
              </div>
              <div className="p-2 border-t border-slate-100 mt-1">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-error hover:bg-error-container/20 rounded-xl transition-colors text-left">
                  <span className="material-symbols-outlined text-[18px]">logout</span> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
