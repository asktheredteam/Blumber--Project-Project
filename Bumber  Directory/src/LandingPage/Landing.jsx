import { useCallback, useState } from "react";
import PropertyMap from "../features/dashboard/components/PropertyMap";
import LandingActions from "./LandingAction";
import Profile from "./ProfileFolder/Profile";
import LocationPermissionCard from "./LocationAccessCard";
import logo from "../assets/WhiteLogo.svg";
import "./LandingStyle/LandingAction.css";
import dummyProperties from "../data/dummyProperties";
import { FaBell } from "react-icons/fa";

function Landing() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // This is where I receive the same information from the Profile Component
  const [userProfile, setUserProfile] = useState(null);
  const [activeNav, setActiveNav] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [isExpanded, setIsExpanded] = useState(true);

  // Generate initials only when the backend provides a name.
  const fullName =
    userProfile?.full_name ||
    userProfile?.name ||
    [userProfile?.first_name, userProfile?.last_name]
      .filter(Boolean)
      .join(" ") ||
    userProfile?.username ||
    "";

  const initials = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  const handleOpenProfile = useCallback(() => {
    setIsProfileOpen(true);
  }, []);

  const handleCloseProfile = useCallback(() => {
    setIsProfileOpen(false);
  }, []);

  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    setIsExpanded(true);
  }, []);

  const handleSearchTyping = useCallback((hasText) => {
    if (hasText) setIsExpanded(false);
  }, []);

  const togglePanel = useCallback(() => {
    setIsExpanded((previous) => !previous);
  }, []);

  const handleAction = useCallback((actionId) => {
    console.log("Action:", actionId);
  }, []);

  const handleNavigate = useCallback((navId) => {
    if (navId === "account") {
      setIsProfileOpen(true);
      return;
    }

    setIsProfileOpen(false);
    console.log("Navigation:", navId);
  }, []);

  return (
    <>
      <div className="location-card-container">
        <LocationPermissionCard />
        <section className="LandingStyle" aria-label="Explore">
          <div className="brand">
            <div className="Logo-container">
              <img src={logo} alt="BisaJo" className="brand-logo" />
            </div>
          </div>

          <header className="topbar">
            <button
              className="topbar-bell"
              type="button"
              aria-label="Notifications"
            >
              <FaBell />
              <span className="badge">2</span>
            </button>

            <button
              className="topbar-avatar"
              type="button"
              aria-label="Open profile"
              onClick={handleOpenProfile}
            >
              {initials || "My Profile"}
            </button>
          </header>

          <Profile
            isOpen={isProfileOpen}
            onClose={handleCloseProfile}
            onProfileLoaded={setUserProfile}
          />

          <div className="mapdiv">
            <PropertyMap properties={dummyProperties} query={searchQuery} />

            <div className="city-card">
              <strong>Accra</strong>
              <small>Greater Accra Region</small>
              <p>Discover your city with BisaJo</p>
            </div>
          </div>

          <LandingActions
            isExpanded={isExpanded}
            isProfileOpen={isProfileOpen}
            activeNav={activeNav}
            setActiveNav={setActiveNav}
            onTogglePanel={togglePanel}
            onSearch={handleSearch}
            onSearchTyping={handleSearchTyping}
            onAction={handleAction}
            onNavigate={handleNavigate}
          />
        </section>
      </div>
    </>
  );
}

export default Landing;
