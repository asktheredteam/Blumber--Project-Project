import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaHome,
  FaBars,
  FaRocketchat,
  FaUser,
  FaCar,
  FaKey,
  FaQuestionCircle,
} from "react-icons/fa";
import { LuLogOut } from "react-icons/lu";
import { IoMegaphoneOutline } from "react-icons/io5";
import { VscReport } from "react-icons/vsc";
import "./LandingStyle/LandingAction.css";

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: <FaHome /> },
  { id: "menu", label: "Menu", icon: <FaBars /> },
  { id: "message", label: "Chat", icon: <FaRocketchat /> },
  { id: "account", label: "Account", icon: <FaUser /> },
  { id: "help", label: "Help", icon: <FaQuestionCircle /> },
  { id: "Report", label: "Report", icon: <VscReport /> },
  { id: "landlord", label: "Register As Landlord", icon: <FaKey /> },
  { id: "driver", label: "Register As Driver", icon: <FaCar /> },
  { id: "advertise", label: "Advertise", icon: <IoMegaphoneOutline /> },
  { id: "logout", label: "Log Out", icon: <LuLogOut /> },
];

const SideNavbar = ({
  isProfileOpen = false,
  onNavigate,
  activeItem,
  isMenuOpen = false,
  setIsMenuOpen,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeNav, setActiveNav] = useState("home");

  useEffect(() => {
    if (isProfileOpen) {
      setActiveNav("account");
    } else if (location.pathname === "/landing") {
      setActiveNav("home");
    } else if (isMenuOpen) {
      setActiveNav("menu");
    }
  }, [location.pathname, isProfileOpen, activeItem]);

  const closeMenu = () => {
    setIsMenuOpen?.(false);
    setActiveNav("home");
  };

  const handleNavigation = (item) => {
    setActiveNav(item.id);

    if (item.id === "menu") {
      setIsMenuOpen?.((previous) => !previous);
      return;
    }

    if (item.id === "logout") {
      localStorage.removeItem("userToken");
      closeMenu();
      navigate("/login");
      return;
    }

    if (item.id === "home") {
      navigate("/landing");
      onNavigate?.("home");
      closeMenu();
      return;
    }

    if (item.path) {
      navigate(item.path);
    }

    onNavigate?.(item.id);
    closeMenu();
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      closeMenu();
    }
  };

  return (
    <>
      {/* Desktop sidebar and mobile bottom navigation */}
      <nav className="bottom-navigation" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${activeNav === item.id ? "active" : ""}`}
            aria-label={item.label}
            onClick={() => handleNavigation(item)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Mobile drawer and backdrop */}
      <div
        className={`mobile-drawer-overlay ${isMenuOpen ? "is-open" : ""}`}
        onClick={handleBackdropClick}
        aria-hidden={!isMenuOpen}
      >
        <aside
          className="mobile-drawer"
          aria-label="Mobile navigation"
          aria-hidden={!isMenuOpen}
        >
          <div className="mobile-drawer-header">
            <h2>Navigation</h2>

            <button
              type="button"
              className="drawer-close"
              aria-label="Close navigation"
              onClick={closeMenu}
            >
              ×
            </button>
          </div>

          <div className="mobile-drawer-items">
            {NAV_ITEMS.filter((item) => item.id !== "menu").map((item) => (
              <button
                key={item.id}
                type="button"
                className={`drawer-nav-item ${
                  activeNav === item.id ? "active" : ""
                }`}
                onClick={() => handleNavigation(item)}
              >
                <span className="drawer-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
};

export default SideNavbar;
