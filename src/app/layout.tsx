
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { Sidebar } from '@/components/layout/sidebar';
import { AuthProvider } from '@/hooks/use-auth';

export const metadata: Metadata = {
  title: 'Aviator No1 Bot',
  description: 'A futuristic batting game with AI-powered provably fair results.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
            <div className="flex min-h-screen bg-gray-900 text-gray-100 font-sans">
                <Sidebar />
                <div className="flex-1 flex flex-col">
                    {children}
                </div>
            </div>
            <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
