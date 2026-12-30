import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These pages became chapters of the story on the home page.
  redirects: async () => [
    { source: "/about", destination: "/#about", permanent: false },
    { source: "/experience", destination: "/#work", permanent: false },
    { source: "/projects", destination: "/#work", permanent: false },
    { source: "/blog/:path*", destination: "/", permanent: false },
  ],
};

export default nextConfig;
