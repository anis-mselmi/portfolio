/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Keeps links to the résumé's old address working.
  async redirects() {
    return [{ source: "/Anis_Mselmi_CV.pdf", destination: "/assets/Anis_Mselmi_CV.pdf", permanent: false }];
  },
};

export default nextConfig;
