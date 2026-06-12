function formatMoney(amount) {
  return Number(amount).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function ApplicationsList({ applications = [] }) {
  return (
    <section className="panel">
      <h2>Applications</h2>

      {applications.length === 0 ? (
        <p className="muted-text">No applications submitted yet.</p>
      ) : (
        <div className="applications-list">
          {applications.map((application) => (
            <article className="application-item" key={application.id}>
              <div>
                <h4>{application.org_name}</h4>
                <p>{application.org_email}</p>
              </div>

              <div>
                <span className={`status-badge ${application.status}`}>
                  {application.status}
                </span>
                <p>{formatMoney(application.requested_amount_usd)}</p>
                <p className="muted-text">{application.submitted_at}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ApplicationsList;