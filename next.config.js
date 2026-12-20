/** @type {import('next').NextConfig} */
const nextConfig = {
  // Legacy Pages Router code reads these via process.env on client and server.
  // Values come from .env / .env.local — never hardcode secrets here.
  env: {
    BASE_URL: process.env.BASE_URL,
    PAYPAL_CLIENT_ID: process.env.PAYPAL_CLIENT_ID,
    CLOUD_UPDATE_PRESET: process.env.CLOUD_UPDATE_PRESET,
    CLOUD_NAME: process.env.CLOUD_NAME,
    CLOUD_API: process.env.CLOUD_API,
  },
  // Old URLs from before the role-based restructure.
  async redirects() {
    return [
      { source: "/profile", destination: "/account", permanent: true },
      { source: "/order/:id", destination: "/account/orders/:id", permanent: true },
      { source: "/product/:id", destination: "/products/:id", permanent: true },
      { source: "/users", destination: "/admin/users", permanent: true },
      { source: "/edit_user/:id", destination: "/admin/users/:id", permanent: true },
      { source: "/categories", destination: "/admin/categories", permanent: true },
      { source: "/admin/heroes", destination: "/admin/banners", permanent: true },
      { source: "/create", destination: "/admin/products/new", permanent: false },
      { source: "/create/:id", destination: "/admin/products/:id", permanent: false },
      { source: "/seller/register", destination: "/seller/join", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

module.exports = nextConfig;
