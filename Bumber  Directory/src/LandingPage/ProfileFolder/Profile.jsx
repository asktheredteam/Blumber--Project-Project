import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./Profile.css";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

function Profile({ isOpen, onClose, onProfileLoaded, onEdit }) {
  const [profileData, setProfileData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    const controller = new AbortController();

    const fetchProfile = async () => {
      const accessToken = localStorage.getItem("accessToken");

      if (!accessToken) {
        setError("Please log in to view your profile.");
        setProfileData({});
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_BASE}/api/profiles/me/`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "ngrok-skip-browser-warning": "true",
          },
          signal: controller.signal,
        });

        const data = await response.json();

        console.log("Status:", response.status);
        console.log("Profile data:", data);

        if (!response.ok) {
          throw new Error(
            data.detail || data.message || "Unable to load your profile.",
          );
        }

        setProfileData(data);

        // Send the profile information to the parent component.
        onProfileLoaded?.(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchProfile();

    // Close the profile drawer when Escape is pressed.
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    // Clean up when the drawer closes or the effect reruns.
    return () => {
      controller.abort();
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose, onProfileLoaded]);

  if (!isOpen) return null;

  const fullName =
    profileData?.full_name ||
    profileData?.name ||
    [profileData?.first_name, profileData?.last_name]
      .filter(Boolean)
      .join(" ") ||
    profileData?.username ||
    "User Name";

  const getInitials = (name) => {
    return (
      name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("") || "U"
    );
  };

  return createPortal(
    <div className="profile-overlay" onClick={onClose}>
      <aside
        className="profile-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="profile-top">
          <h2 id="profile-title">My Profile</h2>

          <button
            type="button"
            className="profile-close"
            onClick={onClose}
            aria-label="Close profile"
          >
            &times;
          </button>
        </div>

        {isLoading ? (
          <p>Loading your profile...</p>
        ) : error ? (
          <p className="profile-error">{error}</p>
        ) : (
          <>
            <div className="profile-avatar-section">
              <div className="profile-avatar">{getInitials(fullName)}</div>

              <h3>{fullName}</h3>
            </div>

            <div className="profile-information">
              <h3>Personal Information</h3>

              <div className="profile-info-item">
                <span>Full Name</span>
                <strong>{fullName}</strong>
              </div>

              <div className="profile-info-item">
                <span>Email Address</span>
                <strong>{profileData?.email || "Not provided"}</strong>
              </div>

              <div className="profile-info-item">
                <span>Phone Number</span>
                <strong>
                  {profileData?.phone_number ||
                    profileData?.phone ||
                    "Not provided"}
                </strong>
              </div>
            </div>

            <button
              type="button"
              className="profile-edit-button"
              onClick={onEdit}
            >
              Edit Profile
            </button>
          </>
        )}
      </aside>
    </div>,
    document.body,
  );
}

export default Profile;
