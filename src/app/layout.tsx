import type { Metadata, Viewport } from 'next';
import { Noto_Sans_TC, Plus_Jakarta_Sans } from 'next/font/google';
import 'leaflet/dist/leaflet.css';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const notoSansTc = Noto_Sans_TC({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-tc',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '台北大安・深夜享樂地圖｜Daan After-Hours Map (21:00–04:00)',
  description:
    '探索台北市大安區 21:00 至凌晨 04:00 的宵夜、酒吧與 KTV 深夜地圖，結合後端即時定位授權同步與步行、YouBike、計程車、大眾運輸抵達時間比較。',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0B1020',
  colorScheme: 'dark light',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-Hant"
      className={`${plusJakartaSans.variable} ${notoSansTc.variable}`}
    >
      <body data-mobile-view="split" data-basemap="dark">
        {children}
      </body>
    </html>
  );
}
