import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'RF Toolbox Pro: Essential Engineering Calculator & Utility',
  description: 'RF Toolbox Pro: The stable, ad-free professional utility for RF engineers. Master VSWR, impedance matching, power conversion, and more with essential calculations.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
