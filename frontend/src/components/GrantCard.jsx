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

function GrantCard({ grant, onViewDetails }) {
  const expired = isExpired(grant.deadline);

  return (
    <article className={`grant-card ${expired ? "expired" : ""}`}>
      <div className="grant-card-header">
        <span className="sector-badge">{grant.sector}</span>
        {expired && <span className="expired-badge">Expired</span>}
      </div>

      <h3>{grant.title}</h3>

      <p className="donor">{grant.donor}</p>

      <p className="description">{grant.description}</p>

      <div className="grant-info-grid">
        <div>
          <span>Funding</span>
          <strong>
            {formatMoney(grant.min_amount_usd)} -{" "}
            {formatMoney(grant.max_amount_usd)}
          </strong>
        </div>

        <div>
          <span>Deadline</span>
          <strong>{grant.deadline || "No deadline"}</strong>
        </div>

        <div>
          <span>Duration</span>
          <strong>{grant.duration_months} months</strong>
        </div>

        <div>
          <span>Applications</span>
          <strong>{grant.application_count || 0}</strong>
        </div>
      </div>

      <button className="primary-button full-width" onClick={onViewDetails}>
        View details
      </button>
    </article>
  );
}

export default GrantCard;