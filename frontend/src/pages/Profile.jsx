import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const riskProfiles = ["conservative", "moderate", "aggressive"];

export default function Profile() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    full_name: "",
    risk_profile: "moderate",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || "",
        risk_profile: user.risk_profile || "moderate",
      });
    }
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await api.put("/users/me", formData);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <Layout>
      <section className="panel panel-narrow">
        <h1 className="panel-title">Profile</h1>

        <p className="muted-text">Email: {user.email}</p>
        <p className="muted-text">KYC Status: {user.kyc_status}</p>

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-field">
            <label className="form-label" htmlFor="full_name">
              Full Name
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              value={formData.full_name}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="risk_profile">
              Risk Profile
            </label>
            <select
              id="risk_profile"
              name="risk_profile"
              value={formData.risk_profile}
              onChange={handleChange}
              className="form-select"
            >
              {riskProfiles.map((option) => (
                <option key={option} value={option}>
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {message ? <p className="form-success">{message}</p> : null}
          {error ? <p className="form-error">{error}</p> : null}

          <button type="submit" disabled={saving} className="primary-button">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </section>
    </Layout>
  );
}
