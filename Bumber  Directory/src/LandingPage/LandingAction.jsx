import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Advert from "./asset/Advertise.png";
import Renting from "./asset/Renting.png";
import Rideicon from "./asset/RideIcon.png";
import LocalServices from "./asset/LocalServices.webp";
import SideNavbar from "./Sidebar.jsx";
import "./LandingStyle/LandingAction.css";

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

const LandingActions = ({
  isExpanded,
  onTogglePanel,
  onAction,
  isProfileOpen,
  onNavigate,
  isMenuOpen,
  setIsMenuOpen,
}) => {
  const navigate = useNavigate();
  const dragStartY = useRef(null);
  const didDrag = useRef(false);
  // Handle action card clicks.
  const handleAction = (action) => {
    if (onAction) {
      onAction(action.id);
    }
    navigate(action.path);
  };

  // Handle drag start.
  const handlePointerDown = (e) => {
    dragStartY.current = e.clientY;
    didDrag.current = false;

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  // Handle drag movement and release.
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

  // Handle panel toggle.
  const handleHandleClick = () => {
    if (didDrag.current) {
      didDrag.current = false;
      return;
    }

    onTogglePanel();
  };

  return (
    <div
      className={`home-actions ${isExpanded ? "is-expanded" : "is-collapsed"}`}
    >
      {/* Drag handle */}
      <button type="button" className="panel-handle">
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
      {isMenuOpen && (
        <div>
          <SideNavbar
            isProfileOpen={isProfileOpen}
            onNavigate={onNavigate}
            isMenuOpen={isMenuOpen}
            setIsMenuOpen={setIsMenuOpen}
          />
        </div>
      )}

      {/* Reusable bottom navigation */}
      <SideNavbar
        isProfileOpen={isProfileOpen}
        onNavigate={onNavigate}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
      />
    </div>
  );
};

export default LandingActions;
