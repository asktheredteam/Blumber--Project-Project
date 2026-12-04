import { useLocationContext } from "./LocationContext";
import "../LandingPage/LandingStyle/LocationPermissionCard.css";

function LocationPermissionCard() {
  const {
    showLocationCard,
    locationError,
    isLocating,
    requestLocation,
    dismissLocationCard,
  } = useLocationContext();

  if (!showLocationCard) return null;

  return (
    <div className="location-card-overlay">
      <div
        className="location-permission-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-card-title"
      >
        <div className="location-card-handle"></div>

        <div className="location-card-icon">📍</div>

        <h3 id="location-card-title">Discover places around you</h3>

        <p>
          Allow BisaJo to access your location so we can help you discover
          nearby houses, businesses and services.
        </p>

        {locationError && (
          <p className="location-error" role="alert">
            {locationError}
          </p>
        )}

        <button
          type="button"
          className="allow-location-btn"
          onClick={requestLocation}
          disabled={isLocating}
        >
          {isLocating ? "Getting your location..." : "Allow Location Access"}
        </button>

        <button
          type="button"
          className="skip-location-btn"
          onClick={dismissLocationCard}
          disabled={isLocating}
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}

export default LocationPermissionCard;
