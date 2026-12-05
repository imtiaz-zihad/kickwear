// Single place for site-wide SEO values.
// Set NEXT_PUBLIC_SITE_URL in .env.local / Vercel when the domain changes.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://kickwear.shop"
).replace(/\/$/, "");

export const SITE_NAME = "Kickwear";
export const SITE_DESCRIPTION =
  "Buy football jerseys in Bangladesh: club, country and retro kits, full and half sleeve. Cash on delivery all over Bangladesh. কিকওয়্যার জার্সি।";

export const FACEBOOK_URL = "https://www.facebook.com/kickwear02";
export const PHONE = "+8801894302115";

export const absoluteUrl = (path: string) =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;