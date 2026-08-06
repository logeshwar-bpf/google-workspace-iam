'use client';

import React, { useEffect, useState } from 'react';
import { Topbar } from '@/components/Topbar';
import { DriftItem } from '@/lib/types';
import { AlertTriangle, CheckCircle2, ShieldAlert, RefreshCw, Sparkles } from 'lucide-react';

export default function DriftLogsPage() {
  const [driftLogs, setDriftLogs] = useState<DriftItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [remediatingId, setRemediatingId] = useState<string | null>(null);

  const fetchDrifts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/drift-logs');
      const data = await res.json();
      setDriftLogs(data);
    } catch (err) {
      console.error('Error fetching drift logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrifts();
  }, []);

  const handleRemediate = async (id: string) => {
    setRemediatingId(id);
    try {
      const res = await fetch('/api/drift-logs/remediate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driftId: id }),
      });
      if (res.ok) fetchDrifts();
    } catch (err) {
      console.error('Error remediating drift:', err);
    } finally {
      setRemediatingId(null);
    }
  };

  const detectedCount = driftLogs.filter((d) => d.status === 'DETECTED').length;

  return (
    <>
      <Topbar
        title="Access Drift Detection"
        subtitle="Identify and remediate unauthorized access or accidental service revocations"
      />

      <div className="content">
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShieldAlert size={26} color="var(--warn)" />
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>Drift Monitoring Status</h3>
              <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--text-2)' }}>
                Compares company access policy against actual Google Workspace API state.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className={`badge ${detectedCount > 0 ? 'badge-warn' : 'badge-ok'}`} style={{ fontSize: '13px', padding: '6px 12px' }}>
              {detectedCount} Access Drifts Detected
            </span>
          </div>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Detected At</th>
                <th>Employee</th>
                <th>Service App</th>
                <th>Expected Policy</th>
                <th>Actual Workspace State</th>
                <th>Drift Type</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Remediation</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-2)' }}>
                    Scanning access state...
                  </td>
                </tr>
              ) : (
                driftLogs.map((drift) => (
                  <tr key={drift.id}>
                    <td style={{ fontSize: '12px', color: 'var(--text-2)', whiteSpace: 'nowrap' }}>
                      {new Date(drift.timestamp).toLocaleString()}
                    </td>
                    <td style={{ fontWeight: 700 }}>
                      <div>{drift.userName}</div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-3)', fontWeight: 400 }}>{drift.userEmail}</div>
                    </td>
                    <td>
                      <span className="badge badge-primary">{drift.service.toUpperCase()}</span>
                    </td>
                    <td>
                      <span className={`badge ${drift.expectedState ? 'badge-ok' : 'badge-risk'}`}>
                        {drift.expectedState ? 'GRANTED' : 'REVOKED'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${drift.actualState ? 'badge-ok' : 'badge-risk'}`}>
                        {drift.actualState ? 'GRANTED' : 'REVOKED'}
                      </span>
                    </td>
                    <td>
                      {drift.driftType === 'UNAUTHORIZED_ACCESS' ? (
                        <span className="badge badge-risk" style={{ fontSize: '11px' }}>
                          Unauthorized Access
                        </span>
                      ) : (
                        <span className="badge badge-warn" style={{ fontSize: '11px' }}>
                          Unexpected Revocation
                        </span>
                      )}
                    </td>
                    <td>
                      {drift.status === 'RESOLVED' ? (
                        <span className="badge badge-ok" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle2 size={12} />
                          Resolved
                        </span>
                      ) : (
                        <span className="badge badge-warn" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <AlertTriangle size={12} />
                          Action Required
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {drift.status === 'DETECTED' && (
                        <button
                          className="btn btn-primary"
                          style={{ padding: '5px 12px', fontSize: '12px' }}
                          onClick={() => handleRemediate(drift.id)}
                          disabled={remediatingId === drift.id}
                        >
                          <RefreshCw size={13} className={remediatingId === drift.id ? 'spin' : ''} />
                          {remediatingId === drift.id ? 'Reconciling...' : 'Sync Policy'}
                        </button>
                      )}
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
