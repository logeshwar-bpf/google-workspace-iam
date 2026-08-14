'use client';

import React, { useEffect, useState } from 'react';
import { Topbar } from '@/components/Topbar';
import { User, ServiceName } from '@/lib/types';
import { CreateUserModal } from '@/components/CreateUserModal';
import { UserDetailModal } from '@/components/UserDetailModal';
import { BulkServiceModal } from '@/components/BulkServiceModal';
import {
  Users,
  UserPlus,
  Layers,
  Sparkles,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export default function PeoplePage() {
  const [users, setUsers] = useState<User[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const limit = 15;
  const [orgStats, setOrgStats] = useState({ geminiActiveCount: 0, meetActiveCount: 0, totalUsersCount: 0 });

  // Selection & Modals
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [inspectUser, setInspectUser] = useState<User | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter === 'active') params.set('suspended', 'false');
      if (statusFilter === 'suspended') params.set('suspended', 'true');
      if (serviceFilter) {
        params.set('service', serviceFilter as ServiceName);
        params.set('serviceState', 'true');
      }
      params.set('page', page.toString());
      params.set('limit', limit.toString());

      const res = await fetch(`/api/users?${params.toString()}`);
      const data = await res.json();
      setUsers(data.data || []);
      setTotalUsers(data.total || 0);
      if (data.orgStats) {
        setOrgStats(data.orgStats);
      }
    } catch (err: any) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, statusFilter, serviceFilter, page]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUserIds(users.map((u) => u.id));
    } else {
      setSelectedUserIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedUserIds((prev) => [...prev, id]);
    } else {
      setSelectedUserIds((prev) => prev.filter((i) => i !== id));
    }
  };

  const handleQuickToggleGemini = async (user: User) => {
    try {
      const res = await fetch(`/api/users/${user.id}/services`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gemini: !user.services.gemini }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === user.id
              ? { ...u, services: { ...u.services, gemini: !u.services.gemini } }
              : u
          )
        );
      }
    } catch (err) {
      console.error('Failed to toggle Gemini:', err);
    }
  };

  const geminiActiveCount = orgStats.geminiActiveCount || users.filter((u) => u.services.gemini).length;
  const gmeetActiveCount = orgStats.meetActiveCount || users.filter((u) => u.services.meet).length;

  return (
    <>
      <Topbar
        title="People & App Service Access"
        subtitle="Provision employees and toggle Gmail, Drive, GMeet, YouTube & Gemini access"
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
      />

      <div className="content">
        {/* Stat Cards */}
        <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', marginBottom: '24px' }}>
          <div className="stat-card">
            <div className="stat-top">
              <span>Total People</span>
              <div className="stat-chip primary">
                <Users size={16} />
              </div>
            </div>
            <div className="stat-num">{totalUsers}</div>
            <div className="stat-foot ok">Company accounts directory</div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Gemini Access</span>
              <div className="stat-chip primary">
                <Sparkles size={16} />
              </div>
            </div>
            <div className="stat-num" style={{ color: 'var(--primary)' }}>
              {geminiActiveCount} <span style={{ fontSize: '18px', color: 'var(--text-3)', fontWeight: 600 }}>/ {users.length}</span>
            </div>
            <div className="stat-foot ok">AI assistance enabled</div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>GMeet Access</span>
              <div className="stat-chip ok">
                <ShieldCheck size={16} />
              </div>
            </div>
            <div className="stat-num" style={{ color: 'var(--ok)' }}>
              {gmeetActiveCount} <span style={{ fontSize: '18px', color: 'var(--text-3)', fontWeight: 600 }}>/ {users.length}</span>
            </div>
            <div className="stat-foot ok">Video conferencing active</div>
          </div>
        </div>

        {/* Filter Bar & Action Header */}
        <div className="card" style={{ padding: '20px 24px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700, color: 'var(--text-2)' }}>
                <SlidersHorizontal size={15} />
                Filter Access:
              </div>

              <select
                className="form-select"
                style={{ width: '150px', padding: '8px 12px', fontSize: '13px' }}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All People</option>
                <option value="active">Active Only</option>
                <option value="suspended">Suspended</option>
              </select>

              <select
                className="form-select"
                style={{ width: '180px', padding: '8px 12px', fontSize: '13px' }}
                value={serviceFilter}
                onChange={(e) => {
                  setServiceFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Services</option>
                <option value="gmail">Gmail Granted</option>
                <option value="drive">Drive Granted</option>
                <option value="meet">GMeet Granted</option>
                <option value="youtube">YouTube Granted</option>
                <option value="gemini">Gemini Granted</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {selectedUserIds.length > 0 && (
                <button
                  className="btn btn-secondary"
                  onClick={() => setIsBulkOpen(true)}
                  style={{ background: 'var(--primary-soft)', color: 'var(--primary)', borderColor: 'transparent' }}
                >
                  <Layers size={16} />
                  Bulk Grant / Revoke ({selectedUserIds.length})
                </button>
              )}

              <button className="btn btn-primary" onClick={() => setIsCreateOpen(true)}>
                <UserPlus size={16} />
                Provision Person
              </button>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input
                    type="checkbox"
                    checked={users.length > 0 && users.every((u) => selectedUserIds.includes(u.id))}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </th>
                <th>Person Name & Email</th>
                <th>Gmail</th>
                <th>Drive</th>
                <th>GMeet</th>
                <th>YouTube</th>
                <th>Gemini AI</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Manage Access</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-2)' }}>
                    Loading people list...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-2)' }}>
                    No people match the selected filters.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const isSelected = selectedUserIds.includes(user.id);
                  const isGeminiOn = !!user.services.gemini;

                  return (
                    <tr key={user.id} style={{ background: isSelected ? 'var(--primary-soft)' : undefined }}>
                      <td>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => handleSelectOne(user.id, e.target.checked)}
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{user.name.fullName}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-2)' }}>{user.primaryEmail}</div>
                      </td>
                      <td>
                        <span className={`service-pill ${user.services.gmail ? 'active' : 'disabled'}`}>
                          {user.services.gmail ? 'Granted' : 'Revoked'}
                        </span>
                      </td>
                      <td>
                        <span className={`service-pill ${user.services.drive ? 'active' : 'disabled'}`}>
                          {user.services.drive ? 'Granted' : 'Revoked'}
                        </span>
                      </td>
                      <td>
                        <span className={`service-pill ${user.services.meet ? 'active' : 'disabled'}`}>
                          {user.services.meet ? 'Granted' : 'Revoked'}
                        </span>
                      </td>
                      <td>
                        <span className={`service-pill ${user.services.youtube ? 'active' : 'disabled'}`}>
                          {user.services.youtube ? 'Granted' : 'Revoked'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <label className="toggle-switch">
                            <input
                              type="checkbox"
                              checked={isGeminiOn}
                              onChange={() => handleQuickToggleGemini(user)}
                            />
                            <span className="slider"></span>
                          </label>
                          <Sparkles size={14} color={isGeminiOn ? 'var(--primary)' : 'var(--text-3)'} />
                        </div>
                      </td>
                      <td>
                        {user.suspended ? (
                          <span className="badge badge-risk">Suspended</span>
                        ) : (
                          <span className="badge badge-ok">Active</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '12px' }}
                          onClick={() => setInspectUser(user)}
                        >
                          Configure
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px' }}>
          <div style={{ fontSize: '12.5px', color: 'var(--text-2)' }}>
            Showing {users.length > 0 ? (page - 1) * limit + 1 : 0} -{' '}
            {Math.min(page * limit, totalUsers)} of {totalUsers} people
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              className="btn btn-secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              style={{ padding: '6px 12px' }}
            >
              <ChevronLeft size={16} />
              Previous
            </button>
            <span style={{ fontSize: '13px', fontWeight: 700 }}>
              Page {page} of {Math.ceil(totalUsers / limit) || 1}
            </span>
            <button
              className="btn btn-secondary"
              disabled={page >= Math.ceil(totalUsers / limit)}
              onClick={() => setPage((p) => p + 1)}
              style={{ padding: '6px 12px' }}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateUserModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        orgUnits={[]}
        licenses={[]}
        onUserCreated={() => fetchUsers()}
      />

      <BulkServiceModal
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        selectedUserIds={selectedUserIds}
        orgUnits={[]}
        onBulkUpdated={() => {
          fetchUsers();
          setSelectedUserIds([]);
        }}
      />

      <UserDetailModal
        user={inspectUser}
        isOpen={!!inspectUser}
        onClose={() => setInspectUser(null)}
        orgUnits={[]}
        roles={[]}
        licenses={[]}
        onUserUpdated={(updatedUser) => {
          fetchUsers();
          if (updatedUser) setInspectUser(updatedUser);
        }}
      />
    </>
  );
}
