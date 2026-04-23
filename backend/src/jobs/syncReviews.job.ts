import cron from "node-cron";
import Platform from "../models/Platform";
import { getValidAccessToken, syncPlatformReviews } from "../controllers/google.controller";

/**
 * Background job: sync Google reviews for every connected business.
 * Runs every 6 hours.
 *
 * Uses delta sync (lastReviewExternalId) so we only pull new reviews,
 * not the entire history on every run.
 */
export function startSyncJob(): void {
  cron.schedule("0 */6 * * *", async () => {
    console.log(`[SyncJob] Starting Google review sync — ${new Date().toISOString()}`);

    const platforms = await Platform.find({
      name: "google",
      connected: true,
    }).select("+accessToken +refreshToken");

    let totalNew = 0;

    for (const platform of platforms) {
      try {
        if (!platform.externalId) {
          console.warn(`[SyncJob] Platform ${platform._id} has no locationId — skipping`);
          continue;
        }

        const accessToken = await getValidAccessToken(platform);
        const saved = await syncPlatformReviews(platform, accessToken);

        totalNew += saved;
        console.log(`[SyncJob] Platform ${platform._id}: ${saved} new review(s)`);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`[SyncJob] Platform ${platform._id} failed: ${message}`);

        await Platform.findByIdAndUpdate(platform._id, {
          lastSyncAt: new Date(),
          lastSyncStatus: "error",
          lastSyncError: message.slice(0, 500),
        });
      }
    }

    console.log(`[SyncJob] Done — ${totalNew} new review(s) total`);
  });

  console.log("[SyncJob] Google review sync job scheduled (every 6 hours)");
}
