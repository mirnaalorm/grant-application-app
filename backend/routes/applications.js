const express = require("express");
const db = require("../db");

// Create an Express router for application-related routes
const router = express.Router();

/*
  POST /applications

  Submits a new application for a grant.

  Validates:
  - required fields are present
  - requested amount is a positive number
  - email has a valid format
  - grant exists
  - grant is not expired
  - requested amount is within the grant's funding range
  - same organization email cannot apply twice to the same grant
*/
router.post("/", (req, res) => {
  try {
    // Read the application data sent by the frontend
    const {
      grant_id,
      org_name,
      org_email,
      requested_amount_usd,
    } = req.body;

    // Check that all required fields were provided
    if (!grant_id || !org_name || !org_email || requested_amount_usd === undefined) {
      return res.status(400).json({
        error: "grant_id, org_name, org_email, and requested_amount_usd are required",
      });
    }

    // Convert requested amount to a number
    const requestedAmount = Number(requested_amount_usd);

    // Make sure the requested amount is a valid positive number
    if (!Number.isFinite(requestedAmount) || requestedAmount <= 0) {
      return res.status(400).json({
        error: "requested_amount_usd must be a positive number",
      });
    }

    // Normalize email so duplicate checks work even with different casing
    const normalizedEmail = org_email.trim().toLowerCase();

    // Simple email format validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        error: "org_email must be a valid email address",
      });
    }

    // Fetch the grant to check if it exists and to read its rules
    const grant = db
      .prepare(
        `
        SELECT
          id,
          min_amount_usd,
          max_amount_usd,
          deadline
        FROM grants
        WHERE id = ?
        `
      )
      .get(grant_id);

    // If the grant does not exist, return 404
    if (!grant) {
      return res.status(404).json({
        error: "Grant not found",
      });
    }

    // Reject applications for expired grants.
    // A null deadline means the grant is still open.
    if (
      grant.deadline !== null &&
      grant.deadline < new Date().toISOString().slice(0, 10)
    ) {
      return res.status(400).json({
        error: "Cannot apply to an expired grant",
      });
    }

    // Check that the requested amount is within the grant funding range
    if (
      requestedAmount < grant.min_amount_usd ||
      requestedAmount > grant.max_amount_usd
    ) {
      return res.status(400).json({
        error: `Requested amount must be between ${grant.min_amount_usd} and ${grant.max_amount_usd}`,
      });
    }

    // Generate a simple unique ID for the new application
    const newApplicationId = `A${Date.now()}`;

    // Prepare the insert query.
    // Status starts as "submitted" and submitted_at is today's date.
    const insertApplication = db.prepare(
      `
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
        date('now')
      )
      `
    );

    // Insert the new application into the database
    insertApplication.run({
      id: newApplicationId,
      grant_id,
      org_name: org_name.trim(),
      org_email: normalizedEmail,
      requested_amount_usd: requestedAmount,
      status: "submitted",
    });

    // Fetch the newly created application so we can return it in the response
    const createdApplication = db
      .prepare(
        `
        SELECT
          id,
          grant_id,
          org_name,
          org_email,
          requested_amount_usd,
          status,
          submitted_at,
          created_at,
          updated_at
        FROM applications
        WHERE id = ?
        `
      )
      .get(newApplicationId);

    // 201 means the application was successfully created
    res.status(201).json({
      message: "Application submitted successfully",
      application: createdApplication,
    });
  } catch (error) {
    /*
      Duplicate applications are blocked by the database UNIQUE constraint:

      UNIQUE (grant_id, org_email)
    */
    if (
      error.code === "SQLITE_CONSTRAINT_UNIQUE" ||
      error.message.includes("UNIQUE constraint failed")
    ) {
      return res.status(409).json({
        error: "This organization has already applied to this grant",
      });
    }

    console.error("Error submitting application:", error);

    res.status(500).json({
      error: "Failed to submit application",
    });
  }
});

module.exports = router;