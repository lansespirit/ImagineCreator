import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import UserMenu from '@/components/auth/UserMenu'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ImagineCreator - AI图像创作平台',
  description: '通过AI智能助手创作专业图像，让创作变得简单高效',
  keywords: ['AI', '图像生成', '创作', '人工智能', '设计'],
  authors: [{ name: 'ImagineCreator Team' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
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