import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useProfile } from "./ProfileContext";
import "./Profile.css";

function Profile({ isOpen, onClose, onEdit }) {
  const { profile, isProfileLoading, profileError } = useProfile();

  // Handle Escape without making another API request.
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const fullName =
    profile?.full_name ||
    profile?.name ||
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    profile?.username ||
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

        {isProfileLoading && !profile ? (
          <p>Loading your profile...</p>
        ) : profileError && !profile ? (
          <p className="profile-error">{profileError}</p>
        ) : !profile ? (
          <p>Developer LogIn NO information is needed for now</p>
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
                <strong>{profile?.email || "Not provided"}</strong>
              </div>

              <div className="profile-info-item">
                <span>Phone Number</span>
                <strong>
                  {profile?.phone_number || profile?.phone || "Not provided"}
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
