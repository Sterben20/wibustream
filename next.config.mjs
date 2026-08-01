/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.sankavollerei.web.id',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'otakudesu.blog',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'otakudesu.cam',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'otakudesu.cloud',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'anichin.cafe',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 's4.anilist.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'anoboy.be',
        port: '',
        pathname: '/**',
      }
    ],
  },
};

export default nextConfig;
