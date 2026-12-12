import { useEffect, useMemo, useState } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import DashboardLayout from "../components/DashboardLayout";
import { useGeolocation } from "../hooks/useGeolocation";
import { searchGeminiEmergencyCare } from "../lib/api";

// Fix leaflet marker assets in Vite build.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const userIcon = L.divIcon({
  className: "",
  html: '<div style="width:20px;height:20px;background:#0f766e;border:3px solid white;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const hospitalIcon = L.divIcon({
  className: "",
  html: '<div style="width:28px;height:28px;background:#b91c1c;border:3px solid white;border-radius:999px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.35);"><span style="color:white;font-size:13px;font-weight:900;line-height:1;">H</span></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const clinicIcon = L.divIcon({
  className: "",
  html: '<div style="width:26px;height:26px;background:#1d4ed8;border:3px solid white;border-radius:999px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.35);"><span style="color:white;font-size:12px;font-weight:900;line-height:1;">C</span></div>',
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

const doctorIcon = L.divIcon({
  className: "",
  html: '<div style="width:26px;height:26px;background:#166534;border:3px solid white;border-radius:999px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.35);"><span style="color:white;font-size:12px;font-weight:900;line-height:1;">D</span></div>',
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

function RecenterMap({ center }) {
  const map = useMap();

  useEffect(() => {
    if (Array.isArray(center) && Number.isFinite(center[0]) && Number.isFinite(center[1])) {
      map.setView(center, 12);
    }
  }, [center, map]);

  return null;
}

export default function EmergencyLocatorPage() {
  const geo = useGeolocation({ autoDetect: true });
  const [radius, setRadius] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [places, setPlaces] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const mapCenter = useMemo(() => {
    if (geo.hasLocation) return [geo.latitude, geo.longitude];
    return [20.5937, 78.9629];
  }, [geo.hasLocation, geo.latitude, geo.longitude]);

  const parseDistanceKm = (value, fallback) => {
    if (Number.isFinite(value)) return Number(value);
    if (typeof fallback === "string") {
      const match = fallback.match(/\d+(\.\d+)?/);
      if (match) return Number(match[0]);
    }
    return Number.POSITIVE_INFINITY;
  };

  const toFiniteNumber = (value) => {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : null;
  };

  const visiblePlaces = useMemo(() => {
    return [...places].sort((a, b) => {
      const aDistance = parseDistanceKm(a?.distanceKm, a?.distanceText);
      const bDistance = parseDistanceKm(b?.distanceKm, b?.distanceText);
      return aDistance - bDistance;
    });
  }, [places]);

  const mappablePlaces = useMemo(() => {
    return visiblePlaces
      .map((place, index) => ({
        ...place,
        __id: place?.id || place?._id || `${place?.name || "place"}-${index}`,
        __lat: toFiniteNumber(place?.lat),
        __lng: toFiniteNumber(place?.lng),
      }))
      .filter((place) => place.__lat !== null && place.__lng !== null);
  }, [visiblePlaces]);

  const mappableDoctors = useMemo(() => {
    return doctors
      .map((doctor, index) => ({
        ...doctor,
        __id: doctor?.id || doctor?._id || `${doctor?.name || "doctor"}-${index}`,
        __lat: toFiniteNumber(doctor?.lat),
        __lng: toFiniteNumber(doctor?.lng),
      }))
      .filter((doctor) => doctor.__lat !== null && doctor.__lng !== null);
  }, [doctors]);

  const emergencyLinks = [
    {
      id: "first-aid",
      label: "Pet First Aid Guide",
      href: "https://www.petmd.com/dog/emergency/common-emergencies",
      description: "Step-by-step first aid information for urgent situations.",
    },
    {
      id: "poison",
      label: "ASPCA Poison Control",
      href: "https://www.aspca.org/pet-care/animal-poison-control",
      description: "Immediate poison safety references and helpline details.",
    },
    {
      id: "red-cross",
      label: "Red Cross Pet Safety",
      href: "https://www.redcross.org/get-help/how-to-prepare-for-emergencies/pet-disaster-preparedness.html",
      description: "Emergency preparedness checklist for pets and families.",
    },
  ];

  const searchNearby = async () => {
    if (!geo.hasLocation) {
      setError("Enable location to search nearby clinics and hospitals.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const data = await searchGeminiEmergencyCare(geo.latitude, geo.longitude, radius);
      setPlaces(Array.isArray(data?.places) ? data.places : []);
      setDoctors(Array.isArray(data?.doctors) ? data.doctors : []);
    } catch (err) {
      setPlaces([]);
      setDoctors([]);
      setError(err?.response?.data?.error || "Failed to search nearby pet care. Check backend Gemini key.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (geo.hasLocation) {
      searchNearby();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo.hasLocation, radius]);

  return (
    <DashboardLayout>
      <div className="h-[calc(100dvh-5rem)] w-full flex flex-col bg-[#f7f8fb]">
        <div className="px-4 md:px-6 py-5 bg-gradient-to-r from-[#5f0812] via-[#861723] to-[#b53642] text-white border-b border-[#cf8b93]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-headline font-black tracking-tight">Emergency Locator</h1>
              <p className="text-[#ffe7ea] text-sm mt-1">Finding 24/7 pet emergency care near your current location.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[10, 20, 40, 80].map((value) => (
                <button
                  key={value}
                  onClick={() => setRadius(value)}
                  className={`px-3 py-2 rounded-full text-xs font-extrabold border transition ${
                    radius === value
                      ? "bg-white text-[#7b1420] border-white"
                      : "bg-white/10 text-white border-white/35 hover:bg-white/20"
                  }`}
                >
                  {value} km
                </button>
              ))}

              <button
                onClick={searchNearby}
                disabled={loading || !geo.hasLocation}
                className="px-5 py-2 rounded-full bg-[#101820] text-white text-sm font-extrabold hover:bg-[#0b1117] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Searching..." : "Broadcast SOS"}
              </button>

              {!geo.hasLocation && (
                <button
                  onClick={geo.detect}
                  className="px-4 py-2 rounded-full bg-white text-[#7b1420] text-sm font-extrabold"
                >
                  Enable Location
                </button>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="px-4 md:px-6 py-2 bg-amber-50 border-b border-amber-200 text-amber-800 text-sm font-semibold">
            {error}
          </div>
        )}

        <div className="flex-1 grid grid-cols-1 xl:grid-cols-[420px_1fr] min-h-0">
          <aside className="order-2 xl:order-1 bg-[#f3f5f8] border-r border-slate-200 overflow-y-auto">
            <div className="p-4 border-b border-[#dde3ea] bg-white sticky top-0 z-10">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-black text-[#191f28]">Nearby Clinics</h2>
                <span className="text-[10px] px-2 py-1 rounded-full font-black bg-[#c6f6ec] text-[#036b5f]">
                  {visiblePlaces.length} ACTIVE NOW
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Sorted by closest distance</p>
            </div>

            <div className="p-4 space-y-3">
              {visiblePlaces.map((place, index) => (
                <div
                  key={place?.id || place?._id || `${place?.name || "place"}-${index}`}
                  className={`p-4 rounded-[28px] border bg-white shadow-sm ${
                    index === 0 ? "border-[#b5313e]" : "border-[#d1d8e0]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg leading-5 font-black text-[#141b25]">{place.name}</h3>
                    <div className="text-right">
                      <p className="text-sm font-black text-[#9f1f2d]">{place.distanceText || "N/A"}</p>
                      <p className="text-[11px] font-bold text-[#f28b35]">{place.rating ? `★ ${place.rating}` : "★ 4.4"}</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{place.address || "Address unavailable"}</p>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    {place.phone ? (
                      <a
                        href={`tel:${place.phone}`}
                        className="inline-flex items-center justify-center rounded-full bg-[#b5313e] text-white py-2 font-extrabold hover:bg-[#9f1f2d]"
                      >
                        Quick Call
                      </a>
                    ) : (
                      <span className="inline-flex items-center justify-center rounded-full bg-slate-300 text-slate-600 py-2 font-bold">
                        No Number
                      </span>
                    )}

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        toFiniteNumber(place.lat) !== null && toFiniteNumber(place.lng) !== null
                          ? `${place.lat},${place.lng}`
                          : `${place.name || ""} ${place.address || ""}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center rounded-full bg-[#65e6d4] text-[#0d4f48] py-2 font-extrabold hover:bg-[#4ddbc8]"
                    >
                      Directions
                    </a>
                  </div>
                </div>
              ))}

              <div className="pt-3">
                <h2 className="text-base font-black text-[#222a35]">On-call Doctors</h2>
                <p className="text-xs text-slate-500 mt-1">{doctors.length} available near your radius</p>
              </div>

              {doctors.map((doctor, index) => (
                <div key={doctor?.id || doctor?._id || `${doctor?.name || "doctor"}-${index}`} className="p-3 rounded-2xl border border-[#cce7e2] bg-[#f3fffc]">
                  <h3 className="text-sm font-extrabold text-emerald-900">{doctor.name}</h3>
                  <p className="text-xs text-emerald-700 mt-1">{doctor.specialization || "Veterinarian"}</p>
                  <p className="text-xs text-slate-700 mt-1">{doctor.clinicName || "Pet Clinic"}</p>
                  <p className="text-xs text-slate-600 mt-1">{doctor.address}</p>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-bold">{doctor.distanceText || ""}</span>
                    {doctor.phone ? (
                      <a href={`tel:${doctor.phone}`} className="text-emerald-800 font-bold hover:underline">
                        Quick Call
                      </a>
                    ) : (
                      <span className="text-slate-400">No phone</span>
                    )}
                  </div>
                </div>
              ))}

              <div className="pt-3">
                <h2 className="text-base font-black text-[#222a35]">Emergency Websites</h2>
                <p className="text-xs text-slate-500 mt-1">Trusted external resources for urgent help</p>
              </div>

              {emergencyLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-3 rounded-2xl border border-[#e2c2c8] bg-[#fff5f7] hover:bg-[#ffe9ed] transition"
                >
                  <p className="text-sm font-black text-[#8f2230]">{link.label}</p>
                  <p className="text-xs text-[#5f4a4f] mt-1">{link.description}</p>
                </a>
              ))}

              {!loading && visiblePlaces.length === 0 && doctors.length === 0 && (
                <div className="p-4 rounded-xl border border-dashed border-slate-300 text-center text-sm text-slate-500 font-semibold">
                  No matching results. Try changing filter, sort, or search radius.
                </div>
              )}
            </div>
          </aside>

          <div className="order-1 xl:order-2 relative min-h-[320px] bg-[#d8dce1]">
            <MapContainer center={mapCenter} zoom={6} className="w-full h-full z-0" scrollWheelZoom>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <RecenterMap center={mapCenter} />

              {geo.hasLocation && (
                <>
                  <Marker position={[geo.latitude, geo.longitude]} icon={userIcon}>
                    <Popup>Your location</Popup>
                  </Marker>
                  <Circle
                    center={[geo.latitude, geo.longitude]}
                    radius={radius * 1000}
                    pathOptions={{ color: "#0d6f64", fillColor: "#0d6f64", fillOpacity: 0.08, weight: 2 }}
                  />
                </>
              )}

              {mappablePlaces.map((place) => (
                <Marker
                  key={place.__id}
                  position={[place.__lat, place.__lng]}
                  icon={place.type === "hospital" ? hospitalIcon : clinicIcon}
                >
                  <Popup>
                    <div className="min-w-[210px]">
                      <h4 className="font-bold text-sm">{place.name}</h4>
                      <p className="text-xs text-slate-600 mt-1">{place.address}</p>
                      <p className="text-xs text-slate-800 mt-1 font-bold">{place.distanceText || ""}</p>
                      {place.phone && (
                        <a href={`tel:${place.phone}`} className="text-xs text-red-700 font-bold mt-1 inline-block">
                          {place.phone}
                        </a>
                      )}
                    </div>
                  </Popup>
                </Marker>
              ))}

              {mappableDoctors.map((doctor) => (
                <Marker key={doctor.__id} position={[doctor.__lat, doctor.__lng]} icon={doctorIcon}>
                  <Popup>
                    <div className="min-w-[210px]">
                      <h4 className="font-bold text-sm">{doctor.name}</h4>
                      <p className="text-xs text-emerald-700 mt-1">{doctor.specialization || "Veterinarian"}</p>
                      <p className="text-xs text-slate-600 mt-1">{doctor.clinicName || "Pet Clinic"}</p>
                      <p className="text-xs text-slate-600 mt-1">{doctor.address}</p>
                      {doctor.phone && (
                        <a href={`tel:${doctor.phone}`} className="text-xs text-emerald-800 font-bold mt-1 inline-block">
                          {doctor.phone}
                        </a>
                      )}
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0)_30%,rgba(25,31,40,0.14)_100%)]" />

            <div className="absolute left-4 right-4 bottom-4 z-20 pointer-events-auto md:left-auto md:right-6 md:w-[420px] p-4 rounded-[22px] bg-white/95 border border-[#e8d2d6] shadow-lg">
              <h3 className="text-lg sm:text-2xl font-black text-[#931f2d]">Emergency Guide: Poisoning</h3>
              <p className="text-xs sm:text-sm text-[#4d4f58] mt-2">
                If your pet ingested something toxic, do not induce vomiting unless instructed by a vet. Keep
                packaging and call a clinic immediately.
              </p>
              <a
                href="https://www.aspca.org/pet-care/animal-poison-control"
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center justify-center rounded-full bg-[#182129] px-5 py-2 text-sm font-extrabold text-white hover:bg-[#0e151c]"
              >
                First Aid Tips
              </a>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
