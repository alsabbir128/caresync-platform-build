import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://caresync-health.vercel.app'),
  title: {
    default: 'CareSync — Book Verified Specialists & Online Consultations',
    template: '%s | CareSync',
  },
  description:
    'CareSync connects patients with verified specialists across cardiology, neurology, pediatrics and more. Compare fees, pick a consultation slot, pay securely and consult in person or online.',
  keywords: [
    'online doctor appointment',
    'verified specialists',
    'telehealth Bangladesh',
    'book doctor slot',
    'cardiology consultation',
  ],
  openGraph: {
    title: 'CareSync — Next-Gen Telehealth & Specialist Care Booking',
    description:
      'Find verified specialists, reserve a consultation slot and consult online or in person, with an AI health assistant for initial triage.',
    type: 'website',
    siteName: 'CareSync',
    images: [{ url: '/images/hero-doctor.png', width: 1200, height: 630, alt: 'CareSync specialist consultation' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CareSync — Next-Gen Telehealth & Specialist Care Booking',
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f8fb' },
    { media: '(prefers-color-scheme: dark)', color: '#0a1622' },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jakarta.variable} bg-background`}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
