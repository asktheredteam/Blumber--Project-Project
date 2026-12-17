
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../../../LandingPage/ProfileFolder/ProfileContext.jsx";

export default function useInteractive() {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    role: "",
    password: "",
    confirmPassword: "",
  });

  const navigate = useNavigate();
  // Access the shared profile context
  const { loadProfile, clearProfile } = useProfile();


  const [error, setError] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const roles = ["landlord", "tenant"];
  const [isLoading, setIsLoading] = useState(false);

  // Validation patterns
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

  const validatePhone = (phoneNumber) => {
    const normalizedPhone = phoneNumber.replace(/[\s()-]/g, "");
    return /^\+?\d{10,14}$/.test(normalizedPhone);
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    if (name === "full_name") {
      newValue = value.replace(/\b\w/g, (char) => char.toUpperCase());
    }

    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));

    setError((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Validate form
  const validate = () => {
    const newErrors = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = "Name is required";
    } else if (formData.full_name.trim().split(/\s+/).length < 2) {
      newErrors.full_name = "Enter your full name";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.phone_number.trim()) {
      newErrors.phone_number = "Phone number is required";
    } else if (!validatePhone(formData.phone_number)) {
      newErrors.phone_number = "Enter a valid phone number";
    }

    if (!formData.role) {
      newErrors.role = "Select a user type";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!passwordRegex.test(formData.password)) {
      newErrors.password =
        "Password must be at least 6 characters and contain a letter and number";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    return newErrors;
  };

  // Submit form
  const formSubmit = async (event) => {
    event.preventDefault();

    const validateErrors = validate();

    if (Object.keys(validateErrors).length > 0) {
      setError(validateErrors);
      return;
    }

    setError((prev) => ({
      ...prev,
      server: "",
    }));

    const payload = new FormData();

    payload.append("full_name", formData.full_name);
    payload.append("email", formData.email);
    payload.append("phone_number", formData.phone_number);
    payload.append("role", formData.role);
    payload.append("password", formData.password);
    payload.append("confirm_password", formData.confirmPassword);

    setIsLoading(true);

    try {
      const API_BASE = (
        import.meta.env.VITE_API_BASE_URL || ""
      ).replace(/\/$/, "");

      const response = await fetch(
        `${API_BASE}/api/users/register/`,
        {
          method: "POST",
          body: payload,
        },
      );

      const data = await response.json();
      console.log("Server response:", data);

      if (!response.ok) {
        setError({
          server:
            data.message ||
            data.detail ||
            data.error ||
            "Registration failed. Please try again.",
        });
        return;
      }

      // Confirm that registration returned an access token.
      const accessToken = data.access;

      if (!accessToken) {
        setError({
          server:
            "Registration succeeded, but no access token was returned. Please log in.",
        });
        return;
      }
      // Clear previous user's profile information.
      clearProfile();
      // Save the newly registered user's token.
      localStorage.setItem("accessToken", accessToken);
      if (data.refresh) {
        localStorage.setItem("refreshToken", data.refresh);
      } else {
        localStorage.removeItem("refreshToken");
      }

      // Fetch the newly registered user's actual profile.
      await loadProfile();
      console.log("Registration and profile loading completed.");
      // Navigate to Landing.
      navigate("/landing", { replace: true });

    } catch (error) {
      console.error("Registration error:", error);
      setError({
        server: "Unable to connect to the server. Please try again.",
      });

    } finally {
      setIsLoading(false);
    }
  };
  return {
    formData,
    error,
    handleChange,
    formSubmit,
    roles,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    isLoading,
  };
}
