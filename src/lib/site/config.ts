// Vercel provides the production hostname, which avoids shipping localhost
// URLs in the sitemap and share cards when NEXT_PUBLIC_SITE_URL is not set.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");
