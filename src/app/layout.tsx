import './globals.css';
import React from 'react';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Sidebar } from '@/components/Sidebar';
import { LiveBackground } from '@/components/LiveBackground';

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
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('iam-theme');if(t){document.documentElement.dataset.theme=t}var p=localStorage.getItem('iam-bg-preset');if(p){document.documentElement.dataset.bgPreset=p}var m=localStorage.getItem('iam-bg-motion');if(m){document.documentElement.dataset.bgMotion=m}}catch(e){}})()`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
          <LiveBackground />
          <div className="app">
            <Sidebar />
            <div className="main">{children}</div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
