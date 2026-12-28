let googleMapsLoad: Promise<typeof google.maps> | undefined;

export function loadGoogleMaps(apiKey: string): Promise<typeof google.maps> {
  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }

  if (!googleMapsLoad) {
    googleMapsLoad = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.async = true;
      script.dataset.zestGoogleMaps = "true";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&libraries=places,geometry&language=en&region=KE`;
      script.onload = () => resolve(window.google.maps);
      script.onerror = () => {
        googleMapsLoad = undefined;
        reject(new Error("Google Maps JavaScript API failed to load."));
      };
      document.head.appendChild(script);
    });
  }

  return googleMapsLoad;
}
