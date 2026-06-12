import { useEffect, useState } from "react";
import { getGrantById } from "../api/grantApi";
import ApplicationForm from "../components/ApplicationForm";
import ApplicationsList from "../components/ApplicationsList";

function formatMoney(amount) {
  return Number(amount).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function isExpired(deadline) {
  if (!deadline) return false;
  return new Date(deadline) < new Date();
}

function GrantDetailPage({ grantId, onBack }) {
  const [grant, setGrant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadGrant() {
    try {
      setLoading(true);
      setError("");

      const data = await getGrantById(grantId);
      setGrant(data.grant || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGrant();
  }, [grantId]);

  if (loading) {
    return (
      <main className="page">
        <button className="secondary-button" onClick={onBack}>
          Back to grants
        </button>
        <p className="state-message">Loading grant details...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page">
        <button className="secondary-button" onClick={onBack}>
          Back to grants
        </button>
        <p className="state-message error-message">{error}</p>
      </main>
    );
  }

  if (!grant) {
    return (
      <main className="page">
        <button className="secondary-button" onClick={onBack}>
          Back to grants
        </button>
        <p className="state-message">Grant not found.</p>
      </main>
    );
  }

  const expired = isExpired(grant.deadline);
  const eligibleCountries = Array.isArray(grant.eligible_countries)
    ? grant.eligible_countries
    : grant.eligible_countries
    ? String(grant.eligible_countries).split(",")
    : [];

  return (
    <main className="page">
      <button className="secondary-button back-button" onClick={onBack}>
        Back to grants
      </button>

      <section className={`detail-hero ${expired ? "expired" : ""}`}>
        <div>
          <div className="grant-card-header">
            <span className="sector-badge">{grant.sector}</span>
            {expired && <span className="expired-badge">Expired</span>}
          </div>

          <h1>{grant.title}</h1>
          <p className="donor">{grant.donor}</p>
          <p>{grant.description}</p>
        </div>
      </section>

      <section className="detail-grid">
        <div className="panel">
          <h2>Grant details</h2>

          <div className="details-list">
            <div>
              <span>Donor type</span>
              <strong>{grant.donor_type}</strong>
            </div>

            <div>
              <span>Funding range</span>
              <strong>
                {formatMoney(grant.min_amount_usd)} -{" "}
                {formatMoney(grant.max_amount_usd)}
              </strong>
            </div>

            <div>
              <span>Duration</span>
              <strong>{grant.duration_months} months</strong>
            </div>

            <div>
              <span>Deadline</span>
              <strong>{grant.deadline || "No deadline"}</strong>
            </div>

            <div>
              <span>Eligible countries</span>
              <strong>
                {eligibleCountries.length > 0
                  ? eligibleCountries.join(", ")
                  : "Not listed"}
              </strong>
            </div>
          </div>
        </div>

        <ApplicationForm
          grant={grant}
          onApplicationSubmitted={loadGrant}
        />
      </section>

      <ApplicationsList applications={grant.applications || []} />
    </main>
  );
}

export default GrantDetailPage;