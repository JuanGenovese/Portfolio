import type { MetadataRoute } from 'next'
import { SITIO } from '@/contenido/sitio'

/** One page: the home. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITIO}/`, changeFrequency: 'monthly', priority: 1 }]
}
