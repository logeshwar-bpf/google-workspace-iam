import './globals.css';
import React from 'react';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Sidebar } from '@/components/Sidebar';

export const metadata = {
  title: 'Google Workspace Access & Provisioning Dashboard',
  description: 'Manage users and service permissions via Directory API.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ThemeProvider>
          <div className="app">
            <Sidebar />
            <div className="main">{children}</div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
