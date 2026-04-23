import axios from "axios";

export const fetchGoogleReviews = async (
  accessToken: string,
  locationId: string,
) => {
  const res = await axios.get(
    `https://mybusiness.googleapis.com/v4/accounts/-/locations/${locationId}/reviews`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  return res.data.reviews;
};
