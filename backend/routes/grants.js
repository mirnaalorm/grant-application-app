const express = require("express");
const db = require("../db");

// Create an Express router for all grant-related routes
const router = express.Router();

/*
  GET /grants

  Returns a paginated list of grants.
  Supports:
  - search by title or donor
  - filter by sector
  - filter by eligible country
  - hide expired grants by default
  - sort by deadline
  - include application count for each grant
*/
router.get("/", (req, res) => {
  try {
    // Read query parameters from the URL
    const {
      search = "",
      sector = "",
      country = "",
      showExpired = "false",
      page = "1",
      limit = "20",
    } = req.query;

    // Convert page and limit to numbers and keep them within safe values
    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
    const limitNumber = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

    // Calculate how many rows to skip for pagination
    const offset = (pageNumber - 1) * limitNumber;

    // These arrays/objects are used to build the SQL WHERE clause safely
    const whereConditions = [];
    const params = {};

    // Search by grant title or donor name
    if (search.trim() !== "") {
      whereConditions.push("(g.title LIKE @search OR g.donor LIKE @search)");
      params.search = `%${search.trim()}%`;
    }

    // Filter by sector if a sector was provided
    if (sector.trim() !== "") {
      whereConditions.push("g.sector = @sector");
      params.sector = sector.trim();
    }

    // Filter by eligible country using the normalized countries table
    if (country.trim() !== "") {
      whereConditions.push(`
        EXISTS (
          SELECT 1
          FROM grant_eligible_countries gec
          WHERE gec.grant_id = g.id
          AND gec.country = @country
        )
      `);
      params.country = country.trim();
    }

    // By default, hide expired grants.
    // Open grants are grants with a future deadline or no deadline.
    if (showExpired !== "true") {
      whereConditions.push("(g.deadline IS NULL OR g.deadline >= date('now'))");
    }

    // Join all WHERE conditions together if any filters exist
    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Main query: fetch grants and count how many applications each grant has
    const grantsQuery = `
      SELECT
        g.id,
        g.title,
        g.donor,
        g.donor_type,
        g.sector,
        g.min_amount_usd,
        g.max_amount_usd,
        g.duration_months,
        g.deadline,
        g.description,
        COUNT(a.id) AS application_count
      FROM grants g
      LEFT JOIN applications a
        ON a.grant_id = g.id
      ${whereClause}
      GROUP BY g.id
      ORDER BY
        g.deadline IS NULL ASC,
        g.deadline ASC
      LIMIT @limit
      OFFSET @offset
    `;

    // Separate count query used to calculate total pages for pagination
    const countQuery = `
      SELECT COUNT(*) AS total
      FROM grants g
      ${whereClause}
    `;

    // Run the main query with filters, limit, and offset
    const grants = db.prepare(grantsQuery).all({
      ...params,
      limit: limitNumber,
      offset,
    });

    // Run the count query using the same filters
    const { total } = db.prepare(countQuery).get(params);

    // Send grants plus pagination/filter/sort information to the frontend
    res.json({
      data: grants,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber),
      },
      filters: {
        search,
        sector,
        country,
        showExpired: showExpired === "true",
      },
      sort: {
        by: "deadline",
        direction: "asc",
        nulls: "last",
      },
    });
  } catch (error) {
    console.error("Error fetching grants:", error);

    res.status(500).json({
      error: "Failed to fetch grants",
    });
  }
});

/*
  GET /grants/sectors

  Returns all unique sectors from the grants table.
  Used by the frontend to build the sector filter dropdown.
*/
router.get("/sectors", (req, res) => {
  try {
    const sectors = db
      .prepare(
        `
        SELECT DISTINCT sector
        FROM grants
        ORDER BY sector ASC
        `
      )
      .all()
      .map((row) => row.sector);

    res.json({
      data: sectors,
    });
  } catch (error) {
    console.error("Error fetching sectors:", error);

    res.status(500).json({
      error: "Failed to fetch sectors",
    });
  }
});

/*
  GET /grants/countries

  Returns all unique eligible countries.
  Used by the frontend to build the country filter dropdown.
*/
router.get("/countries", (req, res) => {
  try {
    const countries = db
      .prepare(
        `
        SELECT DISTINCT country
        FROM grant_eligible_countries
        ORDER BY country ASC
        `
      )
      .all()
      .map((row) => row.country);

    res.json({
      data: countries,
    });
  } catch (error) {
    console.error("Error fetching countries:", error);

    res.status(500).json({
      error: "Failed to fetch countries",
    });
  }
});

/*
  GET /grants/:id

  Returns one grant by ID.
  Also includes:
  - eligible countries
  - applications for this grant
  - application count

  Important:
  This route must stay after /sectors and /countries.
  Otherwise Express would treat "sectors" or "countries" as an ID.
*/
router.get("/:id", (req, res) => {
  try {
    // Read the grant ID from the URL
    const { id } = req.params;

    // Fetch the main grant details
    const grant = db
      .prepare(
        `
        SELECT
          id,
          title,
          donor,
          donor_type,
          sector,
          min_amount_usd,
          max_amount_usd,
          duration_months,
          deadline,
          description,
          created_at,
          updated_at
        FROM grants
        WHERE id = ?
        `
      )
      .get(id);

    // If no grant exists with this ID, return 404
    if (!grant) {
      return res.status(404).json({
        error: "Grant not found",
      });
    }

    // Fetch eligible countries for this grant
    const eligibleCountries = db
      .prepare(
        `
        SELECT country
        FROM grant_eligible_countries
        WHERE grant_id = ?
        ORDER BY country ASC
        `
      )
      .all(id)
      .map((row) => row.country);

    // Fetch applications submitted to this grant
    const applications = db
      .prepare(
        `
        SELECT
          id,
          org_name,
          org_email,
          requested_amount_usd,
          status,
          submitted_at,
          created_at,
          updated_at
        FROM applications
        WHERE grant_id = ?
        ORDER BY submitted_at DESC
        `
      )
      .all(id);

    // Return grant details together with countries and applications
    res.json({
      ...grant,
      eligible_countries: eligibleCountries,
      applications,
      application_count: applications.length,
    });
  } catch (error) {
    console.error("Error fetching grant:", error);

    res.status(500).json({
      error: "Failed to fetch grant",
    });
  }
});

module.exports = router;