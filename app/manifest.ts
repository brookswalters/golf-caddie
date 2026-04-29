import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Golf AI Caddie',
    short_name: 'Caddie',
    description: 'AI-powered golf caddie in your pocket',
    start_url: '/',
    display: 'standalone',
    background_color: '#0f1a0f',
    theme_color: '#166534',
    orientation: 'portrait',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  }
}
