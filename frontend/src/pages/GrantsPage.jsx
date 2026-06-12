import { useEffect, useState } from "react";
import { getGrants } from "../api/grantApi";
import GrantCard from "../components/GrantCard";

const sectors = [
  "",
  "Agriculture",
  "Education",
  "Environment",
  "Gender Equality",
  "Health",
  "Human Rights",
  "Refugee Support",
  "Water & Sanitation",
];

const countries = [
  "",
  "Bangladesh",
  "Colombia",
  "Egypt",
  "Ethiopia",
  "Iraq",
  "Jordan",
  "Kenya",
  "Lebanon",
  "Morocco",
  "Nepal",
  "Senegal",
  "Syria",
  "Tunisia",
  "Uganda",
  "Ukraine",
];

function normalizeGrantsResponse(data) {
  // Case 1: backend returns only an array
  if (Array.isArray(data)) {
    return {
      grants: data,
      totalPages: 1,
      total: data.length,
    };
  }

  // Case 2: backend returns:
  // { data: [...], pagination: { page, limit, total, totalPages } }
  if (data.pagination) {
    return {
      grants: data.data || data.grants || [],
      totalPages:
        data.pagination.totalPages ||
        data.pagination.total_pages ||
        1,
      total:
        data.pagination.total ||
        data.pagination.totalCount ||
        data.pagination.total_count ||
        0,
    };
  }

  // Case 3: backend returns:
  // { grants: [...], totalPages: 16, total: 190 }
  return {
    grants: data.grants || data.data || [],
    totalPages: data.totalPages || data.total_pages || 1,
    total: data.total || data.totalCount || data.total_count || 0,
  };
}

function GrantsPage({ onSelectGrant }) {
  // These are only the values inside the form.
  // Changing these will NOT search automatically.
  const [draftFilters, setDraftFilters] = useState({
    search: "",
    sector: "",
    country: "",
    showExpired: false,
  });

  // These are the filters actually sent to the API.
  // They change only when pressing Search or pagination buttons.
  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    sector: "",
    country: "",
    showExpired: false,
    page: 1,
    limit: 12,
  });

  const [grants, setGrants] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadGrants(filters) {
    try {
      setLoading(true);
      setError("");

      const data = await getGrants(filters);
      const normalized = normalizeGrantsResponse(data);

      setGrants(normalized.grants);
      setTotalPages(normalized.totalPages);
      setTotal(normalized.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGrants(appliedFilters);
  }, [appliedFilters]);

  function handleDraftChange(event) {
    const { name, value, type, checked } = event.target;

    setDraftFilters((currentFilters) => ({
      ...currentFilters,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleSearchSubmit(event) {
    event.preventDefault();

    setAppliedFilters({
      ...draftFilters,
      search: draftFilters.search.trim(),
      page: 1,
      limit: 12,
    });
  }

  function goToPreviousPage() {
    setAppliedFilters((currentFilters) => ({
      ...currentFilters,
      page: Math.max(1, currentFilters.page - 1),
    }));
  }

  function goToNextPage() {
    setAppliedFilters((currentFilters) => ({
      ...currentFilters,
      page: Math.min(totalPages, currentFilters.page + 1),
    }));
  }

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">Grant Application Portal</p>
          <h1>Find grants and submit applications</h1>
          <p>
            Browse funding opportunities, filter by sector or country, and apply
            directly from the grant detail page.
          </p>
        </div>
      </section>

      <section className="filters-panel">
        <form onSubmit={handleSearchSubmit}>
          <div className="search-row">
            <input
              type="text"
              name="search"
              value={draftFilters.search}
              onChange={handleDraftChange}
              placeholder="Search by title or donor..."
            />

            <button className="primary-button" type="submit">
              Search
            </button>
          </div>

          <div className="filters-grid">
            <label>
              Sector
              <select
                name="sector"
                value={draftFilters.sector}
                onChange={handleDraftChange}
              >
                {sectors.map((sector) => (
                  <option key={sector} value={sector}>
                    {sector || "All sectors"}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Country
              <select
                name="country"
                value={draftFilters.country}
                onChange={handleDraftChange}
              >
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {country || "All countries"}
                  </option>
                ))}
              </select>
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                name="showExpired"
                checked={draftFilters.showExpired}
                onChange={handleDraftChange}
              />
              Show expired grants
            </label>
          </div>
        </form>
      </section>

      <div className="results-header">
        <h2>Available grants</h2>

        <p>
          {total > 0
            ? `Results page ${appliedFilters.page} of ${totalPages} pages`
            : "No results yet"}
        </p>
      </div>

      {loading && <p className="state-message">Loading grants...</p>}

      {error && <p className="state-message error-message">{error}</p>}

      {!loading && !error && grants.length === 0 && (
        <p className="state-message">No grants found.</p>
      )}

      {!loading && !error && grants.length > 0 && (
        <>
          <section className="grants-grid">
            {grants.map((grant) => (
              <GrantCard
                key={grant.id}
                grant={grant}
                onViewDetails={() => onSelectGrant(grant.id)}
              />
            ))}
          </section>

          <div className="pagination">
            <button
              className="secondary-button"
              onClick={goToPreviousPage}
              disabled={appliedFilters.page === 1}
            >
              Previous
            </button>

            <span>
              Results page {appliedFilters.page} of {totalPages} pages
            </span>

            <button
              className="secondary-button"
              onClick={goToNextPage}
              disabled={appliedFilters.page === totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </main>
  );
}

export default GrantsPage;