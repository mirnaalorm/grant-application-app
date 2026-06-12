-- schema.sql
-- SQLite schema for the Grants Application app

PRAGMA foreign_keys = ON;

-- Re-run friendly: drop child tables before parent tables.
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS grant_eligible_countries;
DROP TABLE IF EXISTS grants;

-- Main grant opportunities table
CREATE TABLE grants (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    donor TEXT NOT NULL,
    donor_type TEXT NOT NULL,
    sector TEXT NOT NULL,
    min_amount_usd INTEGER NOT NULL,
    max_amount_usd INTEGER NOT NULL,
    duration_months INTEGER NOT NULL,
    -- NULL means the grant has no deadline.
    deadline DATE NULL,
    description TEXT NOT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CHECK (min_amount_usd >= 0),
    CHECK (max_amount_usd >= min_amount_usd),
    CHECK (duration_months > 0),
    CHECK (donor_type IN ('government', 'foundation', 'corporate', 'multilateral'))
);

-- Many-to-many style table for grant eligible countries.
-- A grant can have many countries, and the same country can appear on many grants.
CREATE TABLE grant_eligible_countries (
    grant_id TEXT NOT NULL,
    country TEXT NOT NULL,

    PRIMARY KEY (grant_id, country),

    FOREIGN KEY (grant_id)
        REFERENCES grants(id)
        ON DELETE CASCADE
);

-- Applications submitted by organizations.
CREATE TABLE applications (
    id TEXT PRIMARY KEY,

    grant_id TEXT NOT NULL,
    org_name TEXT NOT NULL,
    org_email TEXT NOT NULL,
    requested_amount_usd INTEGER NOT NULL,

    status TEXT NOT NULL DEFAULT 'submitted',
    submitted_at DATE NOT NULL DEFAULT CURRENT_DATE,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (grant_id)
        REFERENCES grants(id)
        ON DELETE CASCADE,

    CHECK (requested_amount_usd > 0),
    CHECK (status IN ('submitted', 'in_review', 'approved', 'rejected')),

    -- Enforces: same organization email cannot apply twice to the same grant.
    UNIQUE (grant_id, org_email)
);

-- Indexes for GET /grants search and filters.
CREATE INDEX idx_grants_title
ON grants(title);

CREATE INDEX idx_grants_donor
ON grants(donor);

CREATE INDEX idx_grants_sector
ON grants(sector);

CREATE INDEX idx_grants_deadline
ON grants(deadline);

CREATE INDEX idx_grant_eligible_countries_country
ON grant_eligible_countries(country);

-- Indexes for joins and application lookups.
CREATE INDEX idx_applications_grant_id
ON applications(grant_id);

CREATE INDEX idx_applications_org_email
ON applications(org_email);