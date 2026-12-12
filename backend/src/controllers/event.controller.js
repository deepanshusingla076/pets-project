import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";

export const getEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate("createdBy", "name role")
      .sort({ date: 1 });
    const counts = await EventRegistration.aggregate([
      { $group: { _id: "$event", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));
    const withCounts = events.map((e) => ({
      ...e.toObject(),
      interestedCount: countMap[e._id.toString()] || 0,
    }));
    res.json(withCounts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching events" });
  }
};

export const createEvent = async (req, res) => {
  const { title, description, venue, city, date, time, category } = req.body;
  if (!title?.trim() || !description?.trim() || !date) {
    return res.status(400).json({ message: "Title, description, and date are required" });
  }
  try {
    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      venue: venue || "",
      city: city || "",
      date,
      time: time || "",
      category: category || "COMMUNITY",
      createdBy: req.user.userId,
    });
    await event.populate("createdBy", "name role");
    res.status(201).json({ ...event.toObject(), interestedCount: 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error creating event" });
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("createdBy", "name role email phone");
    if (!event) return res.status(404).json({ message: "Event not found" });
    const interestedCount = await EventRegistration.countDocuments({ event: event._id });
    const userRegistered = req.user?.userId
      ? await EventRegistration.exists({ event: event._id, user: req.user.userId })
      : false;
    res.json({ ...event.toObject(), interestedCount, userRegistered: !!userRegistered });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching event" });
  }
};

export const registerForEvent = async (req, res) => {
  const { name, phone, email, petName, petBreed, petAge, remarks } = req.body;
  if (!name?.trim() || !phone?.trim() || !petName?.trim()) {
    return res.status(400).json({ message: "Name, contact, and pet name are required" });
  }
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const existing = await EventRegistration.findOne({
      event: event._id,
      user: req.user.userId,
    });
    if (existing) {
      return res.status(400).json({ message: "You are already registered for this event" });
    }

    const registration = await EventRegistration.create({
      event: event._id,
      user: req.user.userId,
      name: name.trim(),
      phone: phone.trim(),
      email: email?.trim() || "",
      petName: petName.trim(),
      petBreed: petBreed?.trim() || "",
      petAge: petAge?.trim() || "",
      remarks: remarks?.trim() || "",
    });

    res.status(201).json(registration);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error registering for event" });
  }
};

export const getEventRegistrations = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (event.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Only the event creator can view registrations" });
    }
    const registrations = await EventRegistration.find({ event: event._id })
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(registrations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching registrations" });
  }
};

export const exportEventRegistrations = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("createdBy", "name");
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (event.createdBy._id.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const registrations = await EventRegistration.find({ event: event._id }).sort({ createdAt: -1 });
    const format = req.query.format === "pdf" ? "pdf" : "csv";

    if (format === "pdf") {
      const rows = registrations
        .map(
          (r, i) =>
            `<tr><td>${i + 1}</td><td>${escapeHtml(r.name)}</td><td>${escapeHtml(r.phone)}</td><td>${escapeHtml(r.email)}</td><td>${escapeHtml(r.petName)}</td><td>${escapeHtml(r.petBreed)}</td><td>${escapeHtml(r.petAge)}</td><td>${escapeHtml(r.remarks)}</td><td>${new Date(r.createdAt).toLocaleString()}</td></tr>`
        )
        .join("");
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Registrations - ${escapeHtml(event.title)}</title>
        <style>body{font-family:Arial,sans-serif;padding:24px}h1{font-size:20px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #ccc;padding:8px;font-size:12px;text-align:left}th{background:#f0f0f0}</style></head>
        <body><h1>${escapeHtml(event.title)} — Interested Participants</h1><p>${registrations.length} registration(s)</p>
        <table><thead><tr><th>#</th><th>Name</th><th>Phone</th><th>Email</th><th>Pet Name</th><th>Breed</th><th>Age</th><th>Remarks</th><th>Registered</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
      res.setHeader("Content-Type", "text/html");
      res.setHeader("Content-Disposition", `attachment; filename="event-${event._id}-registrations.html"`);
      return res.send(html);
    }

    const header = "Name,Phone,Email,Pet Name,Pet Breed,Pet Age,Remarks,Registered At\n";
    const csv = registrations
      .map((r) =>
        [
          csvCell(r.name),
          csvCell(r.phone),
          csvCell(r.email),
          csvCell(r.petName),
          csvCell(r.petBreed),
          csvCell(r.petAge),
          csvCell(r.remarks),
          csvCell(new Date(r.createdAt).toISOString()),
        ].join(",")
      )
      .join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="event-${event._id}-registrations.csv"`);
    res.send(header + csv);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error exporting registrations" });
  }
};

function csvCell(val) {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
