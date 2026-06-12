const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const dbPath = path.join(__dirname, "grants.db");
const grantsPath = path.join(__dirname, "..", "data", "grants.json");
const applicationsPath = path.join(__dirname, "..", "data", "applications.json");

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

const grants = JSON.parse(fs.readFileSync(grantsPath, "utf8"));
const applications = JSON.parse(fs.readFileSync(applicationsPath, "utf8"));

const clearExistingData = db.transaction(() => {
  db.prepare("DELETE FROM applications").run();
  db.prepare("DELETE FROM grant_eligible_countries").run();
  db.prepare("DELETE FROM grants").run();
});

const insertGrant = db.prepare(`
  INSERT INTO grants (
    id,
    title,
    donor,
    donor_type,
    sector,
    min_amount_usd,
    max_amount_usd,
    duration_months,
    deadline,
    description
  )
  VALUES (
    @id,
    @title,
    @donor,
    @donor_type,
    @sector,
    @min_amount_usd,
    @max_amount_usd,
    @duration_months,
    @deadline,
    @description
  )
`);

const insertEligibleCountry = db.prepare(`
  INSERT INTO grant_eligible_countries (
    grant_id,
    country
  )
  VALUES (
    @grant_id,
    @country
  )
`);

const insertApplication = db.prepare(`
  INSERT INTO applications (
    id,
    grant_id,
    org_name,
    org_email,
    requested_amount_usd,
    status,
    submitted_at
  )
  VALUES (
    @id,
    @grant_id,
    @org_name,
    @org_email,
    @requested_amount_usd,
    @status,
    @submitted_at
  )
`);

const seedDatabase = db.transaction(() => {
  clearExistingData();

  for (const grant of grants) {
    insertGrant.run({
      id: grant.id,
      title: grant.title,
      donor: grant.donor,
      donor_type: grant.donor_type,
      sector: grant.sector,
      min_amount_usd: grant.min_amount_usd,
      max_amount_usd: grant.max_amount_usd,
      duration_months: grant.duration_months,
      deadline: grant.deadline,
      description: grant.description,
    });

    for (const country of grant.eligible_countries) {
      insertEligibleCountry.run({
        grant_id: grant.id,
        country,
      });
    }
  }

  for (const application of applications) {
    insertApplication.run({
      id: application.id,
      grant_id: application.grant_id,
      org_name: application.org_name,
      org_email: application.org_email.toLowerCase(),
      requested_amount_usd: application.requested_amount_usd,
      status: application.status,
      submitted_at: application.submitted_at,
    });
  }
});

try {
  seedDatabase();

  const grantCount = db.prepare("SELECT COUNT(*) AS count FROM grants").get();
  const countryCount = db
    .prepare("SELECT COUNT(*) AS count FROM grant_eligible_countries")
    .get();
  const applicationCount = db
    .prepare("SELECT COUNT(*) AS count FROM applications")
    .get();

  console.log("Database seeded successfully.");
  console.log(`Grants inserted: ${grantCount.count}`);
  console.log(`Eligible country rows inserted: ${countryCount.count}`);
  console.log(`Applications inserted: ${applicationCount.count}`);
} catch (error) {
  console.error("Failed to seed database.");
  console.error(error.message);
  process.exit(1);
} finally {
  db.close();
}