import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import UserMenu from '@/components/auth/UserMenu'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ImagineCreator - AI Image Creation Platform',
  description: 'Create professional images through AI intelligent assistants, making creation simple and efficient',
  keywords: ['AI', 'image generation', 'creation', 'artificial intelligence', 'design'],
  authors: [{ name: 'ImagineCreator Team' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <div id="root">
          <header className="border-b">
            <div className="container mx-auto px-4 py-3">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold">ImagineCreator</h1>
                <UserMenu />
              </div>
            </div>
          </header>
          <main>
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}