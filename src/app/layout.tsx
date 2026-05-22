import type { Metadata } from 'next';
import './globals.css';
import Navbar from '../components/Navbar';
import AuthProvider from '../providers/AuthProvider';

export const metadata: Metadata = {
  title: 'InkFlow | Premium Blogging Platform',
  description: 'InkFlow is a modern content-rich blogging platform with interactive commenting systems.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-screen flex-col bg-[#050508]">
        <AuthProvider>
          <Navbar />
          <main className="flex-grow">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
