import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

interface ReviewAlertData {
  businessName: string;
  toEmail: string;
  author: string;
  platform: string;
  rating: number;
  text: string;
  date: string;
}

interface ReportData {
  businessName: string;
  toEmail: string;
  period: string;
  totalReviews: number;
  avgRating: number;
  negativeCount: number;
  positiveCount: number;
  topPlatform: string;
}

/* ── Negative review alert ── */
export const sendNegativeReviewAlert = async (
  data: ReviewAlertData,
): Promise<void> => {
  const stars = "★".repeat(data.rating) + "☆".repeat(5 - data.rating);

  await transporter.sendMail({
    from: `"ReviewNest" <${process.env.EMAIL_USER}>`,
    to: data.toEmail,
    subject: `⚠️ New ${data.rating}-star review on ${data.platform} — ${data.businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fc; padding: 24px;">

        <!-- Header -->
        <div style="background: #0F1F3D; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <h1 style="color: #F5A623; margin: 0; font-size: 22px;">ReviewNest</h1>
          <p style="color: rgba(255,255,255,0.6); margin: 8px 0 0; font-size: 14px;">Reputation Alert</p>
        </div>

        <!-- Alert box -->
        <div style="background: #FEF2F2; border: 1px solid rgba(239,68,68,0.25); border-radius: 12px; padding: 20px; margin-bottom: 20px;">
          <p style="color: #991B1B; font-weight: 600; margin: 0 0 4px; font-size: 16px;">
            ⚠️ New negative review received
          </p>
          <p style="color: #B91C1C; margin: 0; font-size: 14px;">
            ${data.businessName} · ${data.platform} · ${data.date}
          </p>
        </div>

        <!-- Review content -->
        <div style="background: white; border: 1px solid #E2E8F2; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
            <strong style="color: #0F1F3D;">${data.author}</strong>
            <span style="color: #F5A623; font-size: 18px;">${stars}</span>
          </div>
          <p style="color: #4A5978; font-size: 15px; line-height: 1.6; margin: 0; font-style: italic;">
            "${data.text}"
          </p>
        </div>

        <!-- CTA -->
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${process.env.CLIENT_URL}/dashboard/reviews"
             style="background: #F5A623; color: #0F1F3D; text-decoration: none; padding: 12px 28px; border-radius: 50px; font-weight: 600; font-size: 15px; display: inline-block;">
            View & Respond →
          </a>
        </div>

        <!-- Footer -->
        <p style="text-align: center; color: #8A97B0; font-size: 12px; margin: 0;">
          You're receiving this because you enabled negative review alerts in ReviewNest.<br/>
          <a href="${process.env.CLIENT_URL}/dashboard/settings" style="color: #8A97B0;">Manage notifications</a>
        </p>
      </div>
    `,
  });
};

/* ── Weekly or monthly report ── */
export const sendReport = async (data: ReportData): Promise<void> => {
  const trendEmoji =
    data.avgRating >= 4 ? "📈" : data.avgRating >= 3 ? "➡️" : "📉";

  await transporter.sendMail({
    from: `"ReviewNest" <${process.env.EMAIL_USER}>`,
    to: data.toEmail,
    subject: `${trendEmoji} Your ${data.period} reputation report — ${data.businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fc; padding: 24px;">

        <!-- Header -->
        <div style="background: #0F1F3D; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <h1 style="color: #F5A623; margin: 0; font-size: 22px;">ReviewNest</h1>
          <p style="color: rgba(255,255,255,0.6); margin: 8px 0 0; font-size: 14px;">${data.period} Report · ${data.businessName}</p>
        </div>

        <!-- Stats grid -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px;">
          <div style="background: white; border: 1px solid #E2E8F2; border-radius: 12px; padding: 16px; text-align: center;">
            <p style="font-size: 28px; font-weight: 700; color: #F5A623; margin: 0;">${data.avgRating}</p>
            <p style="font-size: 12px; color: #8A97B0; margin: 4px 0 0;">Average Rating</p>
          </div>
          <div style="background: white; border: 1px solid #E2E8F2; border-radius: 12px; padding: 16px; text-align: center;">
            <p style="font-size: 28px; font-weight: 700; color: #0F1F3D; margin: 0;">${data.totalReviews}</p>
            <p style="font-size: 12px; color: #8A97B0; margin: 4px 0 0;">Total Reviews</p>
          </div>
          <div style="background: #DCFCE7; border: 1px solid #86EFAC; border-radius: 12px; padding: 16px; text-align: center;">
            <p style="font-size: 28px; font-weight: 700; color: #166534; margin: 0;">${data.positiveCount}</p>
            <p style="font-size: 12px; color: #166534; margin: 4px 0 0;">Positive ★4-5</p>
          </div>
          <div style="background: #FEF2F2; border: 1px solid #FECACA; border-radius: 12px; padding: 16px; text-align: center;">
            <p style="font-size: 28px; font-weight: 700; color: #991B1B; margin: 0;">${data.negativeCount}</p>
            <p style="font-size: 12px; color: #991B1B; margin: 4px 0 0;">Negative ★1-2</p>
          </div>
        </div>

        <!-- Top platform -->
        <div style="background: white; border: 1px solid #E2E8F2; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
          <p style="color: #8A97B0; font-size: 12px; margin: 0 0 4px;">Top platform this period</p>
          <p style="color: #0F1F3D; font-weight: 600; font-size: 16px; margin: 0;">${data.topPlatform}</p>
        </div>

        <!-- CTA -->
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${process.env.CLIENT_URL}/dashboard"
             style="background: #F5A623; color: #0F1F3D; text-decoration: none; padding: 12px 28px; border-radius: 50px; font-weight: 600; font-size: 15px; display: inline-block;">
            View Full Dashboard →
          </a>
        </div>

        <p style="text-align: center; color: #8A97B0; font-size: 12px; margin: 0;">
          <a href="${process.env.CLIENT_URL}/dashboard/settings" style="color: #8A97B0;">Manage notifications</a>
        </p>
      </div>
    `,
  });
};
