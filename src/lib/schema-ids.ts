import { SITE_URL } from "@/lib/site";

/**
 * Stable JSON-LD node identifiers (SEO 2026-11-11, structured data only; nothing rendered).
 * Every page already emits one sitewide Plumber node; these @ids let the Service,
 * Article and WebSite nodes point at that same business entity instead of declaring
 * separate anonymous organizations.
 */
export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
/** Existing logo asset already used as the Plumber `image`. */
export const LOGO_URL = `${SITE_URL}/media/logo.png`;
