import crypto from "crypto";
import { Response } from "express";
import {
  getGoogleAuthUrl,
  exchangeCodeForToken,
  refreshAccessToken,
  fetchGoogleAccounts,
  fetchGoogleLocations,
  fetchAllGoogleReviews,
  normalizeStarRating,
} from "../services/google.service";
import Platform from "../models/Platform";
import Business from "../models/Business";
import Review from "../models/Review";
import { AuthRequest } from "../middleware/auth";

// ── Step 1: Redirect user to Google OAuth ────────────────────────────────────

export const connectGoogle = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const business = await Business.findOne({
      userId: req.user!._id,
      isActive: { $ne: false },
    });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    // Generate a random state token for CSRF protection
    const state = crypto.randomBytes(32).toString("hex");

    // Store state encrypted in the Platform record (upsert)
    await Platform.findOneAndUpdate(
      { businessId: business._id, name: "google" },
      { oauthState: state, connected: false },
      { upsert: true, setDefaultsOnInsert: true },
    );

    res.redirect(getGoogleAuthUrl(state));
  } catch {
    res.status(500).json({ success: false, message: "Failed to start Google OAuth" });
  }
};

// ── Step 2: Google redirects back with code + state ──────────────────────────

export const googleCallback = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const CLIENT_URL = process.env.CLIENT_URL ?? "http://localhost:5173";

  try {
    const { code, state, error } = req.query as Record<string, string>;

    // User denied access on Google's consent screen
    if (error) {
      console.error(`[Google OAuth] Denied by user or error: ${error}`);
      res.redirect(`${CLIENT_URL}/dashboard/settings?google=denied`);
      return;
    }

    if (!code || !state) {
      console.error(`[Google OAuth] Missing code or state. code=${!!code} state=${!!state}`);
      res.redirect(`${CLIENT_URL}/dashboard/settings?google=error&reason=missing_params`);
      return;
    }

    const business = await Business.findOne({
      userId: req.user!._id,
      isActive: { $ne: false },
    });
    if (!business) {
      console.error(`[Google OAuth] No business found for user ${req.user!._id}`);
      res.redirect(`${CLIENT_URL}/dashboard/settings?google=error&reason=no_business`);
      return;
    }

    // Validate CSRF state
    const platform = await Platform.findOne({
      businessId: business._id,
      name: "google",
    }).select("+oauthState");

    if (!platform) {
      console.error(`[Google OAuth] No platform record found for business ${business._id}`);
      res.redirect(`${CLIENT_URL}/dashboard/settings?google=error&reason=no_platform`);
      return;
    }

    if (platform.oauthState !== state) {
      console.error(`[Google OAuth] State mismatch. Expected: ${platform.oauthState?.slice(0, 8)}… Got: ${state?.slice(0, 8)}…`);
      res.redirect(`${CLIENT_URL}/dashboard/settings?google=invalid_state`);
      return;
    }

    // Exchange code for tokens
    const tokenData = await exchangeCodeForToken(code);

    // Save tokens — Platform setter encrypts them automatically
    await Platform.findOneAndUpdate(
      { businessId: business._id, name: "google" },
      {
        accessToken: tokenData.access_token,
        ...(tokenData.refresh_token
          ? { refreshToken: tokenData.refresh_token }
          : {}),
        tokenExpiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
        oauthState: undefined, // clear after use
        connected: false,      // becomes true after location is selected
      },
    );

    // Redirect to location selection step
    res.redirect(`${CLIENT_URL}/dashboard/settings?google=select_location`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[Google OAuth] Callback exception: ${message}`);
    const encoded = encodeURIComponent(message.slice(0, 100));
    res.redirect(
      `${process.env.CLIENT_URL ?? "http://localhost:5173"}/dashboard/settings?google=error&reason=${encoded}`,
    );
  }
};

// ── Step 3: Fetch user's Google Business accounts + locations ─────────────────

export const getGoogleLocations = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const business = await Business.findOne({
      userId: req.user!._id,
      isActive: { $ne: false },
    });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    const platform = await Platform.findOne({
      businessId: business._id,
      name: "google",
    }).select("+accessToken +refreshToken");

    if (!platform?.accessToken) {
      res.status(400).json({
        success: false,
        message: "Google is not connected. Please authenticate first.",
      });
      return;
    }

    // Refresh token if expired
    const accessToken = await getValidAccessToken(platform);

    const accounts = await fetchGoogleAccounts(accessToken);
    console.log(`[Google Locations] Found ${accounts.length} account(s)`);

    if (accounts.length === 0) {
      res.json({ success: true, data: [], message: "No Google Business accounts found." });
      return;
    }

    // For each account, fetch its locations
    const result = await Promise.all(
      accounts.map(async (account) => {
        const locations = await fetchGoogleLocations(accessToken, account.name);
        console.log(`[Google Locations] ${account.accountName}: ${locations.length} location(s)`);
        return { account, locations };
      }),
    );

    res.json({ success: true, data: result });
  } catch (err: unknown) {
    // Extract the actual API error message for easier debugging
    const axiosErr = err as { response?: { data?: { error?: { message?: string; status?: string } }; status?: number } };
    const apiMsg = axiosErr.response?.data?.error?.message;
    const apiStatus = axiosErr.response?.data?.error?.status;
    const httpStatus = axiosErr.response?.status;

    console.error(`[Google Locations] API error ${httpStatus} ${apiStatus}: ${apiMsg}`);
    console.error("[Google Locations] Full error:", err);

    const userMessage = apiMsg
      ? `Google API error: ${apiMsg}`
      : "Failed to fetch locations. Check that 'Google My Business API' is enabled in Google Cloud Console.";

    res.status(500).json({ success: false, message: userMessage });
  }
};

// ── Step 4: User selects which location to monitor ───────────────────────────

export const selectGoogleLocation = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { locationName, locationTitle } = req.body;

    // locationName format: "accounts/{accountId}/locations/{locationId}"
    if (!locationName || typeof locationName !== "string") {
      res.status(400).json({ success: false, message: "locationName is required" });
      return;
    }

    const business = await Business.findOne({
      userId: req.user!._id,
      isActive: { $ne: false },
    });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    await Platform.findOneAndUpdate(
      { businessId: business._id, name: "google" },
      {
        externalId: locationName,
        accountLabel: locationTitle || locationName,
        connected: true,
      },
    );

    res.json({
      success: true,
      message: "Google Business location connected successfully.",
    });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ── Disconnect: clear tokens so the user can re-authenticate ─────────────────

export const disconnectGoogle = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const business = await Business.findOne({
      userId: req.user!._id,
      isActive: { $ne: false },
    });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    await Platform.findOneAndUpdate(
      { businessId: business._id, name: "google" },
      {
        accessToken: undefined,
        refreshToken: undefined,
        tokenExpiresAt: undefined,
        oauthState: undefined,
        externalId: undefined,
        accountLabel: undefined,
        connected: false,
        lastSyncAt: undefined,
        lastSyncStatus: undefined,
        lastSyncError: undefined,
        lastReviewExternalId: undefined,
        reviewCount: 0,
      },
    );

    res.json({ success: true, message: "Google disconnected successfully." });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ── Step 5: Manual sync trigger (optional, from Settings page) ───────────────

export const syncGoogleReviews = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const business = await Business.findOne({
      userId: req.user!._id,
      isActive: { $ne: false },
    });
    if (!business) {
      res.status(404).json({ success: false, message: "Business not found" });
      return;
    }

    const platform = await Platform.findOne({
      businessId: business._id,
      name: "google",
      connected: true,
    }).select("+accessToken +refreshToken");

    if (!platform?.externalId) {
      res.status(400).json({
        success: false,
        message: "Google location not selected. Please complete setup first.",
      });
      return;
    }

    const accessToken = await getValidAccessToken(platform);
    const saved = await syncPlatformReviews(platform, accessToken);

    res.json({
      success: true,
      message: `Synced ${saved} new review(s).`,
      newReviews: saved,
    });
  } catch (err) {
    console.error("syncGoogleReviews error:", err);
    res.status(500).json({ success: false, message: "Sync failed" });
  }
};

// ── Shared helpers ────────────────────────────────────────────────────────────

/**
 * Returns a valid (non-expired) access token.
 * Automatically refreshes using the refresh token if needed.
 */
export async function getValidAccessToken(
  platform: InstanceType<typeof Platform>,
): Promise<string> {
  const isExpired =
    !platform.tokenExpiresAt ||
    platform.tokenExpiresAt.getTime() - Date.now() < 60_000; // refresh 1 min early

  if (!isExpired && platform.accessToken) {
    return platform.accessToken;
  }

  if (!platform.refreshToken) {
    throw new Error("Access token expired and no refresh token available. Please reconnect Google.");
  }

  const refreshed = await refreshAccessToken(platform.refreshToken);
  const newExpiry = new Date(Date.now() + refreshed.expires_in * 1000);

  await Platform.findByIdAndUpdate(platform._id, {
    accessToken: refreshed.access_token,
    tokenExpiresAt: newExpiry,
  });

  // Update in-memory so the caller uses the fresh token immediately
  platform.accessToken = refreshed.access_token;
  platform.tokenExpiresAt = newExpiry;

  return refreshed.access_token;
}

/**
 * Fetches new reviews from Google and saves them to the Review collection.
 * Uses delta sync via `lastReviewExternalId`.
 *
 * Returns the number of newly saved reviews.
 */
export async function syncPlatformReviews(
  platform: InstanceType<typeof Platform>,
  accessToken: string,
): Promise<number> {
  const newReviews = await fetchAllGoogleReviews(
    accessToken,
    platform.externalId!,
    platform.lastReviewExternalId ?? undefined,
  );

  if (newReviews.length === 0) return 0;

  let savedCount = 0;

  for (const gReview of newReviews) {
    const rating = normalizeStarRating(gReview.starRating);

    try {
      await Review.findOneAndUpdate(
        { platformId: platform._id, externalId: gReview.reviewId },
        {
          businessId: platform.businessId,
          platformId: platform._id,
          platform: "google",
          externalId: gReview.reviewId,
          author: gReview.reviewer.displayName,
          authorAvatarUrl: gReview.reviewer.profilePhotoUrl,
          rating,
          rawRating: rating,
          ratingScale: 5,
          text: gReview.comment ?? "",
          date: new Date(gReview.createTime),
          fetchedAt: new Date(),
          replied: !!gReview.reviewReply,
          ...(gReview.reviewReply
            ? {
                replyText: gReview.reviewReply.comment,
                repliedAt: new Date(gReview.reviewReply.updateTime),
              }
            : {}),
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
      savedCount++;
    } catch (err: unknown) {
      // Skip duplicates (race condition on concurrent syncs)
      const mongoErr = err as { code?: number };
      if (mongoErr.code !== 11000) throw err;
    }
  }

  // Update delta sync pointer to the latest review we just fetched
  await Platform.findByIdAndUpdate(platform._id, {
    lastReviewExternalId: newReviews[0].reviewId, // newest is first in Google's response
    lastSyncAt: new Date(),
    lastSyncStatus: "success",
    lastSyncError: undefined,
    reviewCount: await Review.countDocuments({
      platformId: platform._id,
    }),
  });

  return savedCount;
}
