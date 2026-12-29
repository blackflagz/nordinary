import type { Metadata } from "next"

import "@/lib/light-fonts.css"
import "./globals.css"

export const metadata: Metadata = {
  title: "Light, test app",
  description: "Every piece of Nordinary, installed in a fresh app",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
