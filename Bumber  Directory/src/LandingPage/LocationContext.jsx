import { createContext, useCallback, useContext, useState } from "react";
const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [userLocation, setUserLocation] = useState(null);
  const [showLocationCard, setShowLocationCard] = useState(true);
  const [locationError, setLocationError] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  const requestLocation = useCallback(() => {
    setLocationError("");
    //Introducing if statement for to ahndle location access pitfalls
    if (!navigator.geolocation) {
      setLocationError("Your browser does not support location access.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setUserLocation(location);
        setShowLocationCard(false);
        setIsLocating(false);
      },

      (error) => {
        setIsLocating(false);

        if (error.code === 1) {
          setLocationError(
            "Location permission was denied.Enable it in your browser settings.",
          );
        } else if (error.code === 2) {
          setLocationError("Your location is currently unavailable.");
        } else {
          setLocationError("Location request timed out.Try again.");
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    );
  }, []);

  const dismissLocationCard = useCallback(() => {
    setShowLocationCard(false);
  }, []);

  const value = {
    userLocation,
    showLocationCard,
    locationError,
    isLocating,
    requestLocation,
    dismissLocationCard,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const context = useContext(LocationContext);

  if (!context) {
    throw new Error("useLocationContext must be used inside LocationProvider");
  }

  return context;
}
