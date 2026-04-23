import { Router } from "express";
import {
  connectGoogle,
  googleCallback,
  getGoogleLocations,
  selectGoogleLocation,
  syncGoogleReviews,
  disconnectGoogle,
} from "../controllers/google.controller";
import { protect } from "../middleware/auth";

const router = Router();

/**
 * GET /api/google/connect
 * Generates OAuth URL + CSRF state, redirects user to Google consent screen.
 * Protected: we need the user ID to associate the OAuth session.
 *
 * Note: uses redirect (not JSON), so the browser cookie is sent automatically
 * even though it's initiated from the frontend via window.location.href.
 */
router.get("/connect", protect, connectGoogle);

/**
 * GET /api/google/callback
 * Google redirects here after user grants/denies access.
 * Protected: browser carries the httpOnly cookie through the redirect chain
 * because sameSite: 'lax' allows cookies on top-level GET navigations.
 */
router.get("/callback", protect, googleCallback);

/**
 * GET /api/google/locations
 * Returns the list of Google Business accounts + locations for the current user.
 * Called by the frontend after OAuth succeeds, to let the user pick a location.
 */
router.get("/locations", protect, getGoogleLocations);

/**
 * POST /api/google/select-location
 * Body: { locationName: "accounts/{a}/locations/{l}", locationTitle: "Bistro Volta" }
 * Saves the chosen location as Platform.externalId and marks platform as connected.
 */
router.post("/select-location", protect, selectGoogleLocation);

/**
 * POST /api/google/sync
 * Manually triggers a review sync for the current user's Google Business.
 * Also called by the cron job for automated syncs.
 */
router.post("/sync", protect, syncGoogleReviews);

/**
 * DELETE /api/google/disconnect
 * Clears all tokens and resets the Google Platform record so the user can re-authenticate.
 */
router.delete("/disconnect", protect, disconnectGoogle);

export default router;
