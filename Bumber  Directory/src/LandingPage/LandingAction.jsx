import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Advert from "./asset/Advertise.png";
import Renting from "./asset/Renting.png";
import Rideicon from "./asset/RideIcon.png";
import LocalServices from "./asset/LocalServices.webp";
import {
  FaHome,
  FaBars,
  FaRocketchat,
  FaUser,
  FaSearch,
  FaCar,
  FaKey,
} from "react-icons/fa";
import { IoMegaphoneOutline } from "react-icons/io5";
import SearchBar from "../features/rent/components/SearchBar";

const STORAGE_KEY = "userSearchHistory";
const MAX_HISTORY = 30;

const ACTIONS = [
  {
    id: "Rent",
    label: "Rent",
    description: "Find and rent houses near you.",
    icon: Renting,
    path: "/rent",
  },
  {
    id: "Ride",
    label: "Ride",
    description: "Book a safe and reliable ride.",
    icon: Rideicon,
    path: "/ride",
  },
  {
    id: "Local Services",
    label: "Local Services",
    description: "Discover nearby businesses and services.",
    icon: LocalServices,
    path: "/services",
  },
  {
    id: "Advertise",
    label: "Advertise",
    description: "Grow your business with BisaJo.",
    icon: Advert,
    path: "/advertise",
  },
];

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: <FaHome /> },

  { id: "menu", label: "Menu", icon: <FaBars />, path: "/dashboard/messages" },

  {
    id: "message",
    label: "Chat",
    icon: <FaRocketchat />,
  },

  { id: "account", label: "Account", icon: <FaUser /> },
  { id: "landlord ", label: "Register As Landlord", icon: <FaKey /> },
  { id: "driver", label: "Register As Driver", icon: <FaCar /> },
  { id: "advertise", label: "Advertise", icon: <IoMegaphoneOutline /> },
];

const loadHistory = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const LandingActions = ({
  isExpanded,
  isProfileOpen,
  onTogglePanel,
  onSearch,
  onSearchTyping,
  onAction,
  onNavigate,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [activeNav, setActiveNav] = useState("home");
  const [history, setHistory] = useState(loadHistory);
  const dragStartY = useRef(null);
  const didDrag = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Continue if browser storage is unavailable.
    }
  }, [history]);

  // Update active navigation based on the current route.
  useEffect(() => {
    if (isProfileOpen) {
      setActiveNav("account");
    } else if (location.pathname === "/dashboard/messages") {
      setActiveNav("message");
    } else {
      setActiveNav("home");
    }
  }, [location.pathname, isProfileOpen]);

  const addHistory = (item) => {
    setHistory((previous) => {
      const updated = [item, ...previous.filter((entry) => entry !== item)];

      return updated.slice(0, MAX_HISTORY);
    });
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;

    setSearch(value);

    if (onSearchTyping) {
      onSearchTyping(value.trim().length > 0);
    }
  };

  // Navigate to the selected action page.
  const handleAction = (action) => {
    addHistory(`Opened: ${action.label}`);

    if (onAction) {
      onAction(action.id);
    }

    navigate(action.path);
  };

  // Handle bottom navigation.
  const handleNavigation = (item) => {
    if (item.id === "menu") {
      navigate(item.path);
      return;
    }

    if (item.id === "account") {
      setActiveNav("account");

      if (onNavigate) {
        onNavigate("account");
      }

      return;
    }

    if (item.id === "home") {
      setActiveNav("home");
      navigate("/landing");
    }

    if (item.id === "message") {
      setActiveNav("message");
      navigate(item.path);
    }

    if (onNavigate) {
      onNavigate(item.id);
    }
  };

  const handlePointerDown = (e) => {
    dragStartY.current = e.clientY;
    didDrag.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e) => {
    if (dragStartY.current === null) return;

    const distance = e.clientY - dragStartY.current;

    if (Math.abs(distance) > 10) {
      didDrag.current = true;

      if (distance > 40 && isExpanded) {
        onTogglePanel();
      }

      if (distance < -40 && !isExpanded) {
        onTogglePanel();
      }
    }

    dragStartY.current = null;
  };

  const handlePointerCancel = () => {
    dragStartY.current = null;
    didDrag.current = false;
  };

  const handleHandleClick = () => {
    if (didDrag.current) {
      didDrag.current = false;
      return;
    }

    onTogglePanel();
  };
  const SideNavbar = () => {
    return (
      <>
        {" "}
        {/* Bottom navigation */}
        <nav className="bottom-navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeNav === item.id ? "active" : ""}`}
              onClick={() => handleNavigation(item)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </>
    );
  };

  return (
    <div
      className={`home-actions ${isExpanded ? "is-expanded" : "is-collapsed"}`}
    >
      {/* Drag handle */}
      <button
        type="button"
        className="panel-handle"
        aria-label={
          isExpanded ? "Collapse action panel" : "Expand action panel"
        }
        aria-expanded={isExpanded}
        onClick={handleHandleClick}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        <span />
      </button>

      {/* Action cards */}
      <div className="action-grid">
        {ACTIONS.map((action) => (
          <button
            key={action.id}
            type="button"
            className="action-card"
            onClick={() => handleAction(action)}
          >
            <img src={action.icon} alt="" className="action-image" />

            <span className="action-text">
              <span className="action-title">{action.label}</span>
              <span className="action-desc">{action.description}</span>
            </span>

            <span className="action-arrow" aria-hidden="true">
              →
            </span>
          </button>
        ))}
      </div>

      <SideNavbar />
    </div>
  );
};

export default LandingActions;
