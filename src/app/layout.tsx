import type { Metadata } from 'next';
import { Geist, Geist_Mono, Noto_Sans_KR } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const notoSansKr = Noto_Sans_KR({
  variable: '--font-noto-kr',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: '마음나침반 — 7요인 기질·성격 진단 및 관계 갈등 통역소',
  description:
    '심리생물학적 7요인(기질 4·성격 3) 이론 기반 자가진단, 부부·가족 기질 궁합 통역, 실시간 AI 맞춤 상담 편지 서비스',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansKr.variable} h-full antialiased`}
    >
      <head>
        <meta name="theme-color" content="#fafafa" />
      </head>
      <body className="min-h-full flex flex-col bg-[#fafafa] text-[#171717] selection:bg-[#ccfbf1] selection:text-[#134e4a]">
        {children}
      </body>
    </html>
  );
}
