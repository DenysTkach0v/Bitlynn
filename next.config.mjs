/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

// `npm run html` builds a static copy in its own folder, so a running dev server is not touched.
// tools/build-html.mjs then packs it into one file: Bitlynn.html.
if (process.env.BITLYNN_HTML === "1") {
  nextConfig.output = "export";
  nextConfig.distDir = ".next-html";
}

export default nextConfig;
