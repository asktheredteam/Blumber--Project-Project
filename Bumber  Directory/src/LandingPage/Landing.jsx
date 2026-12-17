import { useCallback, useState } from "react";
import PropertyMap from "../features/dashboard/components/PropertyMap";
import LandingActions from "./LandingAction";
import Profile from "./ProfileFolder/Profile";
import LocationPermissionCard from "./LocationAccessCard";
import logo from "../assets/WhiteLogo.svg";
import "./LandingStyle/LandingAction.css";
import dummyProperties from "../data/dummyProperties";
import { FaBell } from "react-icons/fa";
import { useProfile } from "../LandingPage/ProfileFolder/ProfileContext.jsx";

function Landing() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Get the shared profile information from ProfileContext
  const { profile } = useProfile();

  // Get the user's name from the backend profile
  const fullName =
    profile?.full_name ||
    profile?.name ||
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    profile?.username ||
    "";

  // Generate the user's initials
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
    if (hasText) {
      setIsExpanded(false);
    }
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

        <Profile isOpen={isProfileOpen} onClose={handleCloseProfile} />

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
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
        />
      </section>
    </div>
  );
}

export default Landing;
