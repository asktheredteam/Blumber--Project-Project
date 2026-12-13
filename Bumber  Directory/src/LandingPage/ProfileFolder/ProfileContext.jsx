import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const ProfileContext = createContext(null);

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Keeps track of the latest profile and any request already in progress.
  const profileRef = useRef(null);
  const requestRef = useRef(null);
  const requestVersionRef = useRef(0);

  const saveProfile = useCallback((data) => {
    profileRef.current = data;
    setProfile(data);
  }, []);

  const loadProfile = useCallback(
    async ({ force = false } = {}) => {
      // Reuse the existing profile unless a refresh is explicitly requested.
      if (!force && profileRef.current) {
        return profileRef.current;
      }

      // Prevent duplicate requests while one is already running.
      if (requestRef.current) {
        return requestRef.current;
      }

      const accessToken = localStorage.getItem("accessToken");

      if (!accessToken) {
        setProfileError("Please log in to view your profile.");
        return null;
      }

      const currentVersion = requestVersionRef.current;

      const request = (async () => {
        setIsProfileLoading(true);
        setProfileError("");

        try {
          const response = await fetch(`${API_BASE}/api/profiles/me/`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "ngrok-skip-browser-warning": "true",
            },
          });

          const text = await response.text();

          let data;

          try {
            data = text ? JSON.parse(text) : {};
          } catch {
            throw new Error("The server returned an invalid response.");
          }

          if (!response.ok) {
            throw new Error(
              data.detail ||
                data.message ||
                data.error ||
                "Unable to load your profile.",
            );
          }

          const actualProfile = data.profile || data.user || data;

          // Ignore a response belonging to an older login session.
          if (currentVersion !== requestVersionRef.current) {
            return null;
          }

          saveProfile(actualProfile);
          return actualProfile;
        } catch (error) {
          if (currentVersion === requestVersionRef.current) {
            setProfileError(error.message || "Unable to load your profile.");
          }

          return null;
        } finally {
          if (currentVersion === requestVersionRef.current) {
            setIsProfileLoading(false);
            requestRef.current = null;
          }
        }
      })();

      requestRef.current = request;
      return request;
    },
    [saveProfile],
  );

  // Load the profile when an authenticated user reloads the application.
  useEffect(() => {
    if (localStorage.getItem("accessToken")) {
      loadProfile();
    }
  }, [loadProfile]);

  // Update the shared profile after a successful profile edit.
  const updateProfile = useCallback(
    (updatedData) => {
      const currentProfile = profileRef.current || {};

      const nextProfile =
        typeof updatedData === "function"
          ? updatedData(currentProfile)
          : { ...currentProfile, ...updatedData };

      saveProfile(nextProfile);
    },
    [saveProfile],
  );

  // Clear profile information when the user logs out or changes accounts.
  const clearProfile = useCallback(() => {
    requestVersionRef.current += 1;
    requestRef.current = null;
    saveProfile(null);
    setProfileError("");
    setIsProfileLoading(false);
  }, [saveProfile]);

  const value = {
    profile,
    isProfileLoading,
    profileError,
    loadProfile,
    updateProfile,
    clearProfile,
  };

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}

export default ProfileProvider;

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error("useProfile must be used inside ProfileProvider");
  }

  return context;
}
