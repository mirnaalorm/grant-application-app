import { useState } from "react";
import { submitApplication } from "../api/applicationApi";

const initialFormData = {
  org_name: "",
  org_email: "",
  requested_amount_usd: "",
};

function ApplicationForm({ grant, onApplicationSubmitted }) {
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const requestedAmount = Number(formData.requested_amount_usd);

    if (!formData.org_name.trim()) {
      setError("Organization name is required.");
      return;
    }

    if (!formData.org_email.trim()) {
      setError("Organization email is required.");
      return;
    }

    if (!Number.isFinite(requestedAmount) || requestedAmount <= 0) {
      setError("Requested amount must be a positive number.");
      return;
    }

    if (
      requestedAmount < grant.min_amount_usd ||
      requestedAmount > grant.max_amount_usd
    ) {
      setError(
        `Requested amount must be between $${grant.min_amount_usd.toLocaleString()} and $${grant.max_amount_usd.toLocaleString()}.`
      );
      return;
    }

    try {
      setSubmitting(true);

      await submitApplication({
        grant_id: grant.id,
        org_name: formData.org_name.trim(),
        org_email: formData.org_email.trim(),
        requested_amount_usd: requestedAmount,
      });

      setSuccess("Application submitted successfully.");
      setFormData(initialFormData);

      if (onApplicationSubmitted) {
        onApplicationSubmitted();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel">
      <h2>Apply for this grant</h2>

      <form className="application-form" onSubmit={handleSubmit}>
        <label>
          Organization name
          <input
            type="text"
            name="org_name"
            value={formData.org_name}
            onChange={handleChange}
            placeholder="Example NGO"
          />
        </label>

        <label>
          Organization email
          <input
            type="email"
            name="org_email"
            value={formData.org_email}
            onChange={handleChange}
            placeholder="contact@example.org"
          />
        </label>

        <label>
          Requested amount USD
          <input
            type="number"
            name="requested_amount_usd"
            value={formData.requested_amount_usd}
            onChange={handleChange}
            placeholder="50000"
          />
        </label>

        {error && <p className="form-message error-message">{error}</p>}
        {success && <p className="form-message success-message">{success}</p>}

        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit application"}
        </button>
      </form>
    </section>
  );
}

export default ApplicationForm;