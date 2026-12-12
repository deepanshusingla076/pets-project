import { z } from "zod";

// ── AUTH ─────────────────────────────────────────────────────────────────────
export const registerSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["owner", "vet", "caretaker"]).optional(),
  phone: z.string().optional(),
  specialization: z.string().optional(),
  yearsExperience: z.number().optional(),
  hourlyRate: z.number().optional(),
  services: z.array(z.string()).optional(),
  bio: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

// ── LOCATION ─────────────────────────────────────────────────────────────────
export const updateLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  city: z.string().optional(),
  state: z.string().optional(),
});

export const nearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(1).max(100).optional().default(10),
  role: z.enum(["vet", "caretaker"]).optional(),
});

// ── BOOKING ──────────────────────────────────────────────────────────────────
export const createBookingSchema = z.object({
  petId: z.string().min(1),
  providerId: z.string().min(1),
  serviceName: z.string().optional(),
  date: z.string().min(1),
  timeSlot: z.string().min(1),
  price: z.number().optional(),
  durationMinutes: z.number().optional(),
});

// ── PET ──────────────────────────────────────────────────────────────────────
export const createPetSchema = z.object({
  name: z.string().min(1, "Pet name is required"),
  species: z.string().min(1, "Species is required"),
  breed: z.string().optional(),
  age: z.number().optional(),
  weight: z.number().optional(),
  height: z.number().optional(),
  dietaryPreferences: z.string().optional(),
  healthStatus: z.enum(["HEALTHY", "NEEDS CHECKUP", "SICK", "RESTING"]).optional(),
  vaccinationStatus: z.enum(["VACCINATED", "PENDING", "OVERDUE"]).optional(),
  imageUrl: z.string().optional(),
  notes: z.string().optional(),
});
