/** @type {import('next').NextConfig} */
const developmentCsp = process.env.NODE_ENV === "development";
const privateRouteCsp =
  `default-src 'self'; base-uri 'self'; connect-src 'self'${developmentCsp ? " ws:" : ""}; ` +
  "font-src 'self' data:; form-action 'self'; frame-ancestors 'none'; frame-src 'none'; " +
  "img-src 'self' data:; object-src 'none'; " +
  `script-src 'self' 'unsafe-inline'${developmentCsp ? " 'unsafe-eval'" : ""}; ` +
  "style-src 'self' 'unsafe-inline'";
const adminLoginCsp =
  `default-src 'self'; base-uri 'self'; connect-src 'self' https://challenges.cloudflare.com${developmentCsp ? " ws:" : ""}; ` +
  "font-src 'self' data:; form-action 'self'; frame-ancestors 'none'; frame-src https://challenges.cloudflare.com; " +
  "img-src 'self' data: https://challenges.cloudflare.com; object-src 'none'; " +
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${developmentCsp ? " 'unsafe-eval'" : ""}; ` +
  "style-src 'self' 'unsafe-inline'";

const nextConfig = {
  agentRules: false,
  turbopack: {
    root: __dirname,
  },
  async redirects() {
    return [
      {
        // Single canonical host. Netlify's primary-domain setting should do
        // this at the edge as well; this keeps it true at the app level.
        source: "/:path*",
        has: [{ type: "host", value: "www.valisenmentalhealth.com" }],
        destination: "https://valisenmentalhealth.com/:path*",
        permanent: true,
      },
      // Former clinician profiles: send visitors and link equity to the team.
      { source: "/therapists/wilfred-bengnwi", destination: "/therapists", permanent: true },
      { source: "/referrals/therapists/wilfred-bengnwi", destination: "/referrals", permanent: true },
      // Common guesses for the OHIP and provider pages.
      { source: "/ohip", destination: "/ohip-psychotherapy", permanent: true },
      { source: "/ohip-waitlist", destination: "/ohip-psychotherapy", permanent: true },
      { source: "/healthcare-providers", destination: "/referrals", permanent: true },
      { source: "/providers", destination: "/referrals", permanent: true },
    ];
  },
  async headers() {
    return [
      // Next applies every matching rule in order. Put the baseline first so
      // the tighter route policies below remain authoritative.
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value:
              "base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
          },
        ],
      },
      {
        // "Save Valisen Care" contact card on quiz results. With nosniff,
        // phones need the vCard type to offer "Add to contacts".
        source: "/valisen-care.vcf",
        headers: [
          { key: "Content-Type", value: "text/vcard; charset=utf-8" },
          { key: "Content-Disposition", value: 'attachment; filename="Valisen Care.vcf"' },
          { key: "Cache-Control", value: "public, max-age=86400" },
        ],
      },
      {
        source: "/c/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          {
            key: "Content-Security-Policy",
            // Permit only the existing request bot challenge, with marketing still excluded.
            value: adminLoginCsp,
          },
        ],
      },
      {
        source: "/welcome/:path+",
        headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
      },
      {
        source: "/referrals/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          // Only same-origin assets and the existing bot challenge may load.
          { key: "Content-Security-Policy", value: adminLoginCsp },
        ],
      },
      {
        // OHIP waitlist: no third-party scripts, referrers or framing. Only
        // same-origin assets and the existing bot challenge may load.
        source: "/ohip-psychotherapy/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Content-Security-Policy", value: adminLoginCsp },
        ],
      },
      {
        source: "/ohip-psychotherapy/withdraw",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        // Stripe returns here with ?session_id=…; keep it out of caches,
        // referrers and search results.
        source: "/donate/thank-you",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        source: "/thank-you",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          {
            key: "Content-Security-Policy",
            value: privateRouteCsp,
          },
        ],
      },
      {
        // The login is the only private route that embeds Cloudflare's
        // challenge. Dashboard/data routes keep the stricter policy above.
        source: "/admin/login",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          {
            key: "Content-Security-Policy",
            value: adminLoginCsp,
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

module.exports = nextConfig;
