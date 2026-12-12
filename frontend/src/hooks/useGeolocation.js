import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Custom hook for browser geolocation with debounced updates.
 * @param {Object} options
 * @param {boolean} options.autoDetect - Auto-detect on mount (default: true)
 * @param {number} options.debounceMs - Debounce interval in ms (default: 5000)
 */
export function useGeolocation({ autoDetect = true, debounceMs = 5000 } = {}) {
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [city, setCity] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const lastUpdate = useRef(0);
  const watchIdRef = useRef(null);
  const applyPosition = useCallback((position) => {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    setLatitude(lat);
    setLongitude(lon);

    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`)
      .then(res => res.json())
      .then(data => {
        const cityName = data.address?.city || data.address?.town || data.address?.village || data.address?.county || "";
        if (cityName) setCity(cityName);
      })
      .catch(err => console.error("Reverse geocoding failed:", err))
      .finally(() => {
        setLoading(false);
        lastUpdate.current = Date.now();
      });
  }, []);

  const detect = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser");
      return;
    }

    const now = Date.now();
    if (now - lastUpdate.current < debounceMs) return;

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        applyPosition(position);
      },
      (err) => {
        setError(err.message || "Failed to get location");
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, [applyPosition, debounceMs]);

  useEffect(() => {
    if (autoDetect) {
      detect();
    }
  }, [autoDetect, detect]);

  useEffect(() => {
    if (!autoDetect || !navigator.geolocation) return undefined;
    if (watchIdRef.current != null) return undefined;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const now = Date.now();
        if (now - lastUpdate.current < debounceMs) return;
        applyPosition(position);
      },
      () => {
        // Silent fail for watch updates; manual detect still available.
      },
      {
        enableHighAccuracy: true,
        maximumAge: 30000,
        timeout: 10000,
      }
    );

    return () => {
      if (watchIdRef.current != null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [applyPosition, autoDetect, debounceMs]);

  return {
    latitude,
    longitude,
    city,
    error,
    loading,
    detect,
    hasLocation: latitude !== null && longitude !== null,
  };
}
