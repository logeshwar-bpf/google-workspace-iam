'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from './ThemeProvider';
import {
  Users,
  History,
  ShieldAlert,
  Sun,
  Moon,
  Building2,
} from 'lucide-react';

export const Sidebar = () => {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { href: '/', label: 'People & App Access', icon: Users, count: '50' },
    { href: '/audit-logs', label: 'Audit Logs', icon: History, count: null },
    { href: '/drift', label: 'Drift Logs', icon: ShieldAlert, count: '4' },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">G</div>
        <div>
          <div className="brand-name">Google Workspace</div>
          <div className="brand-sub">Access & Provisioning</div>
        </div>
      </div>

      <nav className="nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {item.count && (
                <span className={`nav-count ${item.href === '/drift' ? 'warn' : isActive ? 'primary' : ''}`}>
                  {item.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-foot">
        <button onClick={toggleTheme} className="theme-toggle">
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
        </button>

        <div className="card" style={{ padding: '12px', margin: 0, background: 'var(--side)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 700 }}>
            <Building2 size={14} color="var(--primary)" />
            <span>company.com</span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '4px' }}>
            Workspace Directory Active
          </div>
        </div>
      </div>
    </aside>
  );
};
