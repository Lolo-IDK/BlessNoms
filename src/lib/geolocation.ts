// Thin wrapper around the browser Geolocation API.
// Resolves with a rounded position, or rejects with a human-readable Error.

export interface GeoOrigin {
  lat: number;
  lng: number;
  /** Reported accuracy radius in metres. */
  accuracy: number;
}

// 3 decimal places is roughly 110 m, enough to sort by distance
// without keeping a precise fix on the device.
const round = (value: number) => Math.round(value * 1000) / 1000;

const messages: Record<number, string> = {
  1: "Location permission was denied. Allow it in your browser settings, or pick a neighbourhood instead.",
  2: "Your location could not be determined. Pick a neighbourhood instead.",
  3: "Finding your location timed out. Try again, or pick a neighbourhood.",
};

export function getCurrentPosition(timeoutMs = 10000): Promise<GeoOrigin> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      reject(new Error("This browser does not support location. Pick a neighbourhood instead."));
      return;
    }
    if (typeof window !== "undefined" && !window.isSecureContext) {
      reject(new Error("Location needs a secure (https or localhost) connection."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: round(position.coords.latitude),
          lng: round(position.coords.longitude),
          accuracy: position.coords.accuracy,
        }),
      (failure) =>
        reject(new Error(messages[failure.code] ?? "Could not get your location.")),
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 5 * 60 * 1000 },
    );
  });
}
