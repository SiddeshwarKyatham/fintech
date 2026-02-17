import React from "react";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <Layout>
      <section className="panel">
        <div className="panel-header">
          <h1 className="panel-title">Dashboard</h1>
        </div>

        <p className="panel-line">
          Welcome, <span className="value-text">{user?.full_name || "User"}</span>
        </p>
        <p className="panel-line">
          Risk profile: <span className="value-text">{user?.risk_profile || "Not set"}</span>
        </p>
      </section>
    </Layout>
  );
}
