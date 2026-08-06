'use client';

import React, { useEffect, useState } from 'react';
import { Topbar } from '@/components/Topbar';
import { AuditLog } from '@/lib/types';
import { History, ShieldAlert, CheckCircle2, User, Sliders, FolderTree } from 'lucide-react';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/audit-logs')
      .then((r) => r.json())
      .then((data) => setLogs(Array.isArray(data) ? data : (data.logs || [])))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Topbar
        title="Directory Audit Logging"
        subtitle="Chronological audit history of all user provisioning, service toggles, and OU updates"
      />

      <div className="content">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Action Event</th>
                <th>Target User / Resource</th>
                <th>Details</th>
                <th>Initiated By</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-2)' }}>
                    Loading audit trail...
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontSize: '12px', color: 'var(--text-2)', whiteSpace: 'nowrap' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td>
                      <span className="badge badge-primary">{log.action}</span>
                    </td>
                    <td style={{ fontWeight: 700 }}>{log.target}</td>
                    <td style={{ fontSize: '12.5px', color: 'var(--text-2)' }}>{log.details}</td>
                    <td style={{ fontSize: '12px', color: 'var(--text-3)' }}>{log.actor}</td>
                    <td>
                      <span className={`badge ${log.status === 'SUCCESS' ? 'badge-ok' : 'badge-alert'}`}>{log.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
