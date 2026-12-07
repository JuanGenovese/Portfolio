import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { SITIO } from '@/contenido/sitio'
import { CONTACTO } from '@/contenido/trayectoria'
import { SCRIPT_DEL_TEMA, TEMA_PRINCIPAL } from '@/tema/tema'
import './globals.css'

/*
 * Self-hosted (OFL, latin subset, see fuentes/LICENCIA-*.txt): the build does not depend on
 * reaching Google Fonts. Archivo is variable in weight and width: titles use font-stretch 108%.
 */
const archivo = localFont({
  src: './fuentes/archivo-variable.woff2',
  weight: '100 900',
  style: 'normal',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  variable: '--fuente-archivo',
  display: 'swap',
})

const plexMono = localFont({
  src: [
    { path: './fuentes/ibm-plex-mono-400.woff2', weight: '400', style: 'normal' },
    { path: './fuentes/ibm-plex-mono-500.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--fuente-plex-mono',
  display: 'swap',
})

const TITULO = 'Juan Cruz Genovese · Desarrollador Full Stack'
const DESCRIPCION =
  'Desarrollador Full Stack en Córdoba, Argentina. Python/FastAPI, Vue, React, Node y PostgreSQL. Sistemas de gestión pública de punta a punta. Descargá mi CV.'

export const metadata: Metadata = {
  // The domain in production. Canonical, og:url and the shared image are built from it.
  metadataBase: new URL(SITIO),
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    url: '/',
    siteName: 'Juan Cruz Genovese',
    title: TITULO,
    description: DESCRIPCION,
  },
  twitter: { card: 'summary_large_image', title: TITULO, description: DESCRIPCION },
}

/** Who the site is about, for search engines (schema.org Person). */
const PERSONA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Juan Cruz Genovese',
  jobTitle: 'Desarrollador Full Stack',
  url: SITIO,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Córdoba',
    addressCountry: 'AR',
  },
  sameAs: [CONTACTO.linkedin, CONTACTO.github],
}

export const viewport: Viewport = {
  themeColor: '#0F1626',
  colorScheme: 'dark light',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // Dark by default; the head script may swap in a saved choice before React loads.
    <html
      lang="es-AR"
      className={`${archivo.variable} ${plexMono.variable}`}
      data-tema={TEMA_PRINCIPAL}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_DEL_TEMA }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSONA) }}
        />
        {/* Without JavaScript nothing would reveal the sections: show them as they are. */}
        <noscript>
          <style>{'.revelar{opacity:1;transform:none}'}</style>
        </noscript>
        {children}
      </body>
    </html>
  )
}
