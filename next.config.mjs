/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "randomuser.me",
      },
    ],
  },
  serverExternalPackages: [
    "@stream-io/node-sdk",
    "@stream-io/video-react-sdk",
    "@prisma/client",
    "pg",
  ],
};

export default nextConfig;
