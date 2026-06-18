import type React from "react"
import type { Metadata } from "next"
import { Inter, Plus_Jakarta_Sans } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ScrollToTop } from "@/components/scroll-to-top"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700", "800"],
})

export const metadata: Metadata = {
  title: "Found On Campus - AI-Powered Academic Planning for Students & Advisors",
  description:
    "Smart course planning platform with AI recommendations, automatic scheduling, assignment tracking, and advisor collaboration. Optimize your academic journey.",
  generator: "found-on-campus-project",
  icons: {
    icon: "/apple-icon.png",
    apple: "/apple-icon.png",
  },
}

import { Toaster } from "@/components/ui/sonner"
import { AuthProvider } from "@/components/auth-provider"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`} suppressHydrationWarning>
      <body className={`font-sans antialiased`} suppressHydrationWarning>
        <AuthProvider>
          {children}
          <Toaster position="top-center" richColors />
          <ScrollToTop />
          <Analytics />
        </AuthProvider>
      </body>
    </html>
  )
}
