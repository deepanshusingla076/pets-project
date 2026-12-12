import React, { useEffect, useState, useRef } from "react";
import {
  createGroup,
  createEvent,
  getGroups,
  getGroupMessages,
  sendGroupMessage,
  getEvents,
  getEventById,
  registerForEvent,
  getEventRegistrations,
  downloadEventRegistrationsExport,
  getMe,
} from "../lib/api";
import DashboardLayout from "../components/DashboardLayout";

const GROUP_CATEGORIES = ["PLAYDATE", "SUPPORT", "BREED_SPECIFIC", "TRAINING", "OTHER"];
const EVENT_CATEGORIES = ["PLAYDATE", "TRAINING", "ADOPTION", "WELLNESS", "COMMUNITY", "OTHER"];

export default function CommunityChatPage() {
  const [user, setUser] = useState(null);
  const [groups, setGroups] = useState([]);
  const [events, setEvents] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [activeGroup, setActiveGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef(null);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventDetail, setEventDetail] = useState(null);
  const [eventDetailLoading, setEventDetailLoading] = useState(false);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    name: "", phone: "", email: "", petName: "", petBreed: "", petAge: "", remarks: "",
  });
  const [registering, setRegistering] = useState(false);
  const [registrations, setRegistrations] = useState([]);
  const [showRegistrationsList, setShowRegistrationsList] = useState(false);

  const [groupDraft, setGroupDraft] = useState({ name: "", description: "", category: "OTHER" });
  const [eventDraft, setEventDraft] = useState({
    title: "", description: "", venue: "", city: "", date: "", time: "", category: "COMMUNITY",
  });
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("petconnect_user");
    if (stored) {
      const u = JSON.parse(stored);
      setUser(u);
      setRegisterForm((f) => ({
        ...f,
        name: u.name || "",
        phone: u.phone || "",
        email: u.email || "",
      }));
    }
    getMe().then((u) => {
      setUser(u);
      setRegisterForm((f) => ({
        ...f,
        name: u.name || "",
        phone: u.phone || "",
        email: u.email || "",
      }));
    }).catch(() => {});
    loadGroups();
    loadEvents();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadGroups() {
    setGroupsLoading(true);
    try {
      const data = await getGroups();
      setGroups(Array.isArray(data) ? data : []);
    } catch {
      setFeedback({ type: "error", text: "Failed to load discussion groups." });
    } finally {
      setGroupsLoading(false);
    }
  }

  async function loadEvents() {
    setEventsLoading(true);
    try {
      const data = await getEvents();
      setEvents(Array.isArray(data) ? data : []);
    } catch {
      setFeedback({ type: "error", text: "Failed to load events." });
    } finally {
      setEventsLoading(false);
    }
  }

  async function openGroupChat(group) {
    setActiveGroup(group);
    setChatLoading(true);
    try {
      const data = await getGroupMessages(group._id);
      setActiveGroup(data.group);
      setMessages(data.messages || []);
    } catch {
      setFeedback({ type: "error", text: "Could not open group chat." });
      setActiveGroup(null);
    } finally {
      setChatLoading(false);
    }
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!messageText.trim() || !activeGroup?._id) return;
    setSending(true);
    try {
      const msg = await sendGroupMessage(activeGroup._id, messageText.trim());
      setMessages((prev) => [...prev, msg]);
      setMessageText("");
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Failed to send message." });
    } finally {
      setSending(false);
    }
  }

  async function openEvent(event) {
    setSelectedEvent(event);
    setShowRegisterForm(false);
    setShowRegistrationsList(false);
    setEventDetailLoading(true);
    try {
      const detail = await getEventById(event._id);
      setEventDetail(detail);
      if (detail.createdBy?._id === user?._id || detail.createdBy === user?._id) {
        const regs = await getEventRegistrations(event._id);
        setRegistrations(regs);
      }
    } catch {
      setFeedback({ type: "error", text: "Could not load event details." });
    } finally {
      setEventDetailLoading(false);
    }
  }

  function closeEventModal() {
    setSelectedEvent(null);
    setEventDetail(null);
    setShowRegisterForm(false);
    setShowRegistrationsList(false);
  }

  async function handleRegister(e) {
    e.preventDefault();
    if (!selectedEvent?._id) return;
    setRegistering(true);
    try {
      await registerForEvent(selectedEvent._id, registerForm);
      setFeedback({ type: "success", text: "You are registered for this event!" });
      setShowRegisterForm(false);
      const detail = await getEventById(selectedEvent._id);
      setEventDetail(detail);
      loadEvents();
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Registration failed." });
    } finally {
      setRegistering(false);
    }
  }

  async function handleCreateGroup(e) {
    e.preventDefault();
    if (!groupDraft.name.trim() || !groupDraft.description.trim()) return;
    setIsCreatingGroup(true);
    try {
      await createGroup({
        name: groupDraft.name.trim(),
        description: groupDraft.description.trim(),
        category: groupDraft.category,
      });
      setGroupDraft({ name: "", description: "", category: "OTHER" });
      setFeedback({ type: "success", text: "Discussion group created." });
      loadGroups();
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Could not create group." });
    } finally {
      setIsCreatingGroup(false);
    }
  }

  async function handleCreateEvent(e) {
    e.preventDefault();
    if (!eventDraft.title.trim() || !eventDraft.description.trim() || !eventDraft.date) return;
    setIsCreatingEvent(true);
    try {
      await createEvent({
        ...eventDraft,
        title: eventDraft.title.trim(),
        description: eventDraft.description.trim(),
        date: new Date(eventDraft.date).toISOString(),
      });
      setEventDraft({ title: "", description: "", venue: "", city: "", date: "", time: "", category: "COMMUNITY" });
      setFeedback({ type: "success", text: "Local event created." });
      loadEvents();
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Could not create event." });
    } finally {
      setIsCreatingEvent(false);
    }
  }

  const isEventCreator = eventDetail && (
    eventDetail.createdBy?._id === user?._id || eventDetail.createdBy === user?._id
  );

  const formatWhen = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-US", {
      weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
    });
  };

  const formatMsgTime = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  return (
    <DashboardLayout>
      <div className="min-h-full bg-[#edf1f4] p-3 sm:p-4 md:p-6">
        <div className="mx-auto max-w-7xl space-y-5">
          {feedback.text && (
            <div className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${feedback.type === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
              {feedback.text}
              <button type="button" className="ml-3 underline" onClick={() => setFeedback({ type: "", text: "" })}>Dismiss</button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
            <section className="min-w-0 rounded-[24px] md:rounded-[30px] bg-white shadow-sm overflow-hidden min-h-[min(70dvh,520px)] xl:min-h-[520px] flex flex-col">
              {!activeGroup ? (
                <>
                  <header className="px-5 py-4 border-b border-slate-100 bg-[#0f7c75] text-white">
                    <h2 className="text-xl font-black font-headline">Discussions</h2>
                    <p className="text-sm text-white/80 mt-0.5">Tap a group to open the chat</p>
                  </header>
                  <div className="flex-1 overflow-y-auto">
                    {groupsLoading ? (
                      <p className="p-8 text-center text-slate-500">Loading groups...</p>
                    ) : groups.length === 0 ? (
                      <p className="p-8 text-center text-slate-500">No groups yet. Create one below.</p>
                    ) : (
                      groups.map((group) => (
                        <button
                          key={group._id}
                          type="button"
                          onClick={() => openGroupChat(group)}
                          className="w-full flex items-center gap-4 px-5 py-4 border-b border-slate-50 hover:bg-[#f0faf9] transition-all text-left"
                        >
                          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#0c766f] to-[#16212f] flex items-center justify-center text-white font-black text-xl shrink-0">
                            {group.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-800 truncate">{group.name}</p>
                            <p className="text-sm text-slate-500 truncate">{group.description}</p>
                            <p className="text-[11px] text-primary font-bold mt-0.5">{group.category} · {group.members?.length || 0} members</p>
                          </div>
                          <span className="material-symbols-outlined text-slate-300">chevron_right</span>
                        </button>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleCreateGroup} className="p-4 border-t border-slate-100 bg-slate-50 space-y-2">
                    <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Create new group</p>
                    <input className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Group name" value={groupDraft.name} onChange={(e) => setGroupDraft((p) => ({ ...p, name: e.target.value }))} />
                    <textarea rows={2} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm resize-none" placeholder="Description" value={groupDraft.description} onChange={(e) => setGroupDraft((p) => ({ ...p, description: e.target.value }))} />
                    <button type="submit" disabled={isCreatingGroup} className="w-full py-2.5 bg-[#0f7c75] text-white rounded-xl font-bold text-sm disabled:opacity-50">
                      {isCreatingGroup ? "Creating..." : "Create Group"}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <header className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 bg-[#0f7c75] text-white shrink-0">
                    <button type="button" onClick={() => { setActiveGroup(null); setMessages([]); }} className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30">
                      <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold truncate">{activeGroup.name}</p>
                      <p className="text-xs text-white/80 truncate">{activeGroup.members?.length || 0} members</p>
                    </div>
                  </header>
                  <div className="flex-1 overflow-y-auto bg-[#e8ecef] p-3 sm:p-4 space-y-3 min-h-[min(52dvh,360px)] xl:min-h-[360px]">
                    {chatLoading ? (
                      <p className="text-center text-slate-500 text-sm">Loading messages...</p>
                    ) : messages.length === 0 ? (
                      <p className="text-center text-slate-500 text-sm">No messages yet. Say hello!</p>
                    ) : (
                      messages.map((msg) => {
                        const isMine = msg.author?._id === user?._id || msg.author === user?._id;
                        return (
                          <div key={msg._id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[85%] sm:max-w-[80%] min-w-0 rounded-2xl px-3 sm:px-4 py-2.5 shadow-sm ${isMine ? "bg-[#dcf8c6] rounded-tr-sm" : "bg-white rounded-tl-sm"}`}>
                              {!isMine && <p className="text-[11px] font-bold text-[#0f7c75] mb-0.5">{msg.author?.name || "Member"}</p>}
                              <p className="text-sm text-slate-800 break-words [overflow-wrap:anywhere]">{msg.content}</p>
                              <p className="text-[10px] text-slate-400 text-right mt-1">{formatMsgTime(msg.createdAt)}</p>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={chatEndRef} />
                  </div>
                  <form onSubmit={handleSendMessage} className="flex gap-2 p-3 border-t border-slate-100 bg-white shrink-0">
                    <input
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#0c827b]"
                    />
                    <button type="submit" disabled={sending || !messageText.trim()} className="w-11 h-11 rounded-full bg-[#0f7c75] text-white flex items-center justify-center disabled:opacity-50">
                      <span className="material-symbols-outlined">send</span>
                    </button>
                  </form>
                </>
              )}
            </section>

            <aside className="space-y-4">
              <article className="rounded-[30px] bg-white p-5 shadow-sm">
                <h3 className="text-xl font-black text-slate-800 font-headline mb-1">Local Events</h3>
                <p className="text-sm text-slate-500 mb-4">Tap an event for details & registration</p>
                {eventsLoading ? (
                  <p className="text-sm text-slate-400">Loading...</p>
                ) : events.length === 0 ? (
                  <p className="text-sm text-slate-400 rounded-xl border border-dashed p-4 text-center">No events yet</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {events.map((ev) => (
                      <button
                        key={ev._id}
                        type="button"
                        onClick={() => openEvent(ev)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#ecf5f7] border border-[#c5e4e0] hover:bg-[#dff0ed] hover:border-[#0f7c75]/40 transition-all text-left"
                      >
                        <span className="material-symbols-outlined text-[18px] text-[#0f7c75]">event</span>
                        <span className="font-bold text-sm text-slate-800">{ev.title}</span>
                        {ev.interestedCount > 0 && (
                          <span className="text-[10px] font-black bg-[#0f7c75] text-white px-2 py-0.5 rounded-full">{ev.interestedCount}</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </article>

              <form onSubmit={handleCreateEvent} className="rounded-[30px] bg-white p-5 shadow-sm space-y-3">
                <h3 className="text-lg font-black text-slate-800">Host an Event</h3>
                <input className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Event name" value={eventDraft.title} onChange={(e) => setEventDraft((p) => ({ ...p, title: e.target.value }))} required />
                <textarea rows={2} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm resize-none" placeholder="Description" value={eventDraft.description} onChange={(e) => setEventDraft((p) => ({ ...p, description: e.target.value }))} required />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input type="date" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" value={eventDraft.date} onChange={(e) => setEventDraft((p) => ({ ...p, date: e.target.value }))} required />
                  <input className="rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Time" value={eventDraft.time} onChange={(e) => setEventDraft((p) => ({ ...p, time: e.target.value }))} />
                </div>
                <input className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Venue" value={eventDraft.venue} onChange={(e) => setEventDraft((p) => ({ ...p, venue: e.target.value }))} />
                <button type="submit" disabled={isCreatingEvent} className="w-full py-2.5 bg-primary text-white rounded-xl font-bold text-sm disabled:opacity-50">
                  {isCreatingEvent ? "Creating..." : "Create Event"}
                </button>
              </form>
            </aside>
          </div>
        </div>
      </div>

      {selectedEvent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={closeEventModal}>
          <div className="bg-white rounded-[1.5rem] sm:rounded-[2rem] w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-hidden shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3 p-4 sm:p-6 border-b border-slate-100 shrink-0">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-primary">{eventDetail?.category || selectedEvent.category}</span>
                <h2 className="text-xl font-extrabold text-slate-800 mt-1">{eventDetail?.title || selectedEvent.title}</h2>
              </div>
              <button type="button" onClick={closeEventModal} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
              {eventDetailLoading ? (
                <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
              ) : eventDetail && (
                <>
                  <p className="text-slate-600 text-sm leading-relaxed">{eventDetail.description}</p>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-[10px] font-black text-slate-400 uppercase">When</p>
                      <p className="font-bold text-slate-800">{formatWhen(eventDetail.date)}{eventDetail.time ? ` · ${eventDetail.time}` : ""}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-[10px] font-black text-slate-400 uppercase">Interested</p>
                      <p className="font-bold text-slate-800">{eventDetail.interestedCount || 0} people</p>
                    </div>
                    {eventDetail.venue && (
                      <div className="col-span-2 bg-slate-50 rounded-xl p-3">
                        <p className="text-[10px] font-black text-slate-400 uppercase">Venue</p>
                        <p className="font-bold text-slate-800">{eventDetail.venue}{eventDetail.city ? `, ${eventDetail.city}` : ""}</p>
                      </div>
                    )}
                  </div>

                  {isEventCreator && (
                    <div className="rounded-2xl border border-primary/20 bg-primary-container/20 p-4 space-y-3">
                      <p className="font-bold text-slate-800">You created this event</p>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => setShowRegistrationsList(!showRegistrationsList)} className="px-4 py-2 bg-white border border-primary/30 rounded-xl text-sm font-bold text-primary">
                          {showRegistrationsList ? "Hide" : "View"} interested ({registrations.length})
                        </button>
                        <button type="button" onClick={() => downloadEventRegistrationsExport(selectedEvent._id, "csv")} className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold">
                          Export Excel (CSV)
                        </button>
                        <button type="button" onClick={() => downloadEventRegistrationsExport(selectedEvent._id, "pdf")} className="px-4 py-2 bg-slate-800 text-white rounded-xl text-sm font-bold">
                          Export PDF
                        </button>
                      </div>
                      {showRegistrationsList && registrations.length > 0 && (
                        <div className="max-h-40 overflow-y-auto space-y-2">
                          {registrations.map((r) => (
                            <div key={r._id} className="bg-white rounded-lg p-3 text-xs">
                              <p className="font-bold">{r.name} · {r.phone}</p>
                              <p className="text-slate-500">Pet: {r.petName} ({r.petBreed}) {r.petAge && `· ${r.petAge}`}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {!isEventCreator && !eventDetail.userRegistered && !showRegisterForm && (
                    <button type="button" onClick={() => setShowRegisterForm(true)} className="w-full py-3.5 bg-primary text-white rounded-xl font-bold hover:bg-primary-dim">
                      Interested / Register
                    </button>
                  )}
                  {eventDetail.userRegistered && (
                    <p className="text-center text-green-700 font-bold text-sm py-2">✓ You are registered for this event</p>
                  )}

                  {showRegisterForm && !eventDetail.userRegistered && (
                    <form onSubmit={handleRegister} className="space-y-3 border-t border-slate-100 pt-4">
                      <p className="font-bold text-slate-800">Quick registration</p>
                      <input required className="w-full rounded-xl border px-3 py-2.5 text-sm" placeholder="Your name" value={registerForm.name} onChange={(e) => setRegisterForm((p) => ({ ...p, name: e.target.value }))} />
                      <input required className="w-full rounded-xl border px-3 py-2.5 text-sm" placeholder="Phone" value={registerForm.phone} onChange={(e) => setRegisterForm((p) => ({ ...p, phone: e.target.value }))} />
                      <input className="w-full rounded-xl border px-3 py-2.5 text-sm" placeholder="Email (optional)" value={registerForm.email} onChange={(e) => setRegisterForm((p) => ({ ...p, email: e.target.value }))} />
                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest pt-1">Pet details</p>
                      <input required className="w-full rounded-xl border px-3 py-2.5 text-sm" placeholder="Pet name" value={registerForm.petName} onChange={(e) => setRegisterForm((p) => ({ ...p, petName: e.target.value }))} />
                      <div className="grid grid-cols-2 gap-2">
                        <input className="w-full rounded-xl border px-3 py-2.5 text-sm" placeholder="Breed" value={registerForm.petBreed} onChange={(e) => setRegisterForm((p) => ({ ...p, petBreed: e.target.value }))} />
                        <input className="w-full rounded-xl border px-3 py-2.5 text-sm" placeholder="Age" value={registerForm.petAge} onChange={(e) => setRegisterForm((p) => ({ ...p, petAge: e.target.value }))} />
                      </div>
                      <textarea rows={2} className="w-full rounded-xl border px-3 py-2.5 text-sm resize-none" placeholder="Remarks (optional)" value={registerForm.remarks} onChange={(e) => setRegisterForm((p) => ({ ...p, remarks: e.target.value }))} />
                      <button type="submit" disabled={registering} className="w-full py-3 bg-primary text-white rounded-xl font-bold disabled:opacity-50">
                        {registering ? "Submitting..." : "Submit Registration"}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
