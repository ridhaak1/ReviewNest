import axios from "axios";

const TOKEN_URL = "https://oauth2.googleapis.com/token";

// ── Auth URL ──────────────────────────────────────────────────────────────────

export function getGoogleAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/business.manage",
    access_type: "offline",
    prompt: "consent", // force refresh_token on every auth
    state,             // CSRF protection
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

// ── Token exchange ────────────────────────────────────────────────────────────

export interface GoogleTokenResponse {
  access_token: string;
  refresh_token?: string; // only present on first auth
  expires_in: number;     // seconds
  token_type: string;
  scope: string;
}

export async function exchangeCodeForToken(
  code: string,
): Promise<GoogleTokenResponse> {
  const { data } = await axios.post<GoogleTokenResponse>(TOKEN_URL, {
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    grant_type: "authorization_code",
    code,
  });
  return data;
}

// ── Token refresh ─────────────────────────────────────────────────────────────

export interface RefreshedToken {
  access_token: string;
  expires_in: number;
}

export async function refreshAccessToken(
  refreshToken: string,
): Promise<RefreshedToken> {
  const { data } = await axios.post<RefreshedToken>(TOKEN_URL, {
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });
  return data;
}

// ── Google Business Profile: Accounts (v4) ───────────────────────────────────
// Uses the unified v4 API — only "Google My Business API" needs to be enabled.

export interface GmbAccount {
  name: string;        // "accounts/{accountId}"
  accountName: string; // display name
  type: string;        // "PERSONAL" | "LOCATION_GROUP" | "USER_GROUP"
}

export async function fetchGoogleAccounts(
  accessToken: string,
): Promise<GmbAccount[]> {
  const { data } = await axios.get<{ accounts?: GmbAccount[] }>(
    "https://mybusinessaccountmanagement.googleapis.com/v1/accounts",
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  return data.accounts ?? [];
}

// ── Google Business Profile: Locations (v4) ──────────────────────────────────

export interface GmbLocation {
  name: string;   // "accounts/{accountId}/locations/{locationId}"
  title: string;  // normalized display name (mapped from v4 locationName)
  storefrontAddress?: { locality?: string };
  websiteUri?: string;
}

export async function fetchGoogleLocations(
  accessToken: string,
  accountName: string, // "accounts/{accountId}"
): Promise<GmbLocation[]> {
  const { data } = await axios.get<{ locations?: any[] }>(
    `https://mybusinessbusinessinformation.googleapis.com/v1/${accountName}/locations`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: {
        readMask: "name,title,storefrontAddress,websiteUri",
      },
    },
  );

  return (data.locations ?? []).map((loc) => ({
    name: loc.name,
    title: loc.title ?? loc.name,
    storefrontAddress: {
      locality: loc.storefrontAddress?.locality,
    },
    websiteUri: loc.websiteUri,
  }));
}

// ── Google Business Profile: Reviews ─────────────────────────────────────────

export interface GmbReview {
  reviewId: string;     // unique ID on Google's side
  reviewer: {
    displayName: string;
    profilePhotoUrl?: string;
  };
  starRating: "ONE" | "TWO" | "THREE" | "FOUR" | "FIVE";
  comment?: string;
  createTime: string;   // ISO 8601
  updateTime: string;
  reviewReply?: {
    comment: string;
    updateTime: string;
  };
}

const STAR_TO_NUMBER: Record<GmbReview["starRating"], number> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
};

export function normalizeStarRating(star: GmbReview["starRating"]): number {
  return STAR_TO_NUMBER[star] ?? 3;
}

export interface FetchReviewsResult {
  reviews: GmbReview[];
  nextPageToken?: string;
}

/**
 * Fetches one page of reviews for a Google Business location.
 *
 * @param accessToken   Valid OAuth access token
 * @param locationName  Full resource name: "accounts/{a}/locations/{l}"
 * @param pageToken     Pass to fetch the next page (pagination)
 */
export async function fetchGoogleReviewsPage(
  accessToken: string,
  locationName: string,
  pageToken?: string,
): Promise<FetchReviewsResult> {
  const params: Record<string, string | number> = { pageSize: 50 };
  if (pageToken) params.pageToken = pageToken;

  const { data } = await axios.get<{
    reviews?: GmbReview[];
    nextPageToken?: string;
  }>(`https://mybusiness.googleapis.com/v4/${locationName}/reviews`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    params,
  });

  return {
    reviews: data.reviews ?? [],
    nextPageToken: data.nextPageToken,
  };
}

/**
 * Fetches ALL reviews for a location, following pagination.
 * For delta sync, stops when it encounters `lastReviewExternalId`.
 *
 * @param accessToken          Valid OAuth access token
 * @param locationName         Full resource name: "accounts/{a}/locations/{l}"
 * @param lastExternalId       Stop fetching once we see this reviewId (delta sync)
 */
export async function fetchAllGoogleReviews(
  accessToken: string,
  locationName: string,
  lastExternalId?: string,
): Promise<GmbReview[]> {
  const allReviews: GmbReview[] = [];
  let pageToken: string | undefined;

  do {
    const { reviews, nextPageToken } = await fetchGoogleReviewsPage(
      accessToken,
      locationName,
      pageToken,
    );

    for (const review of reviews) {
      // Delta sync: stop when we reach a review we already have
      if (lastExternalId && review.reviewId === lastExternalId) {
        return allReviews;
      }
      allReviews.push(review);
    }

    pageToken = nextPageToken;
  } while (pageToken);

  return allReviews;
}
