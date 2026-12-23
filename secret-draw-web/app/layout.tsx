import './globals.css';
import type { Metadata } from 'next';
export const metadata:Metadata={title:'Bốc thăm bí mật',description:'Bốc thăm ngẫu nhiên 1-1'};
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="vi"><body>{children}</body></html>; }
