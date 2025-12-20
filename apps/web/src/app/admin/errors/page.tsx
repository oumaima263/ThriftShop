'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface ErrorLog {
  id: string;
  type: string;
  message: string;
  platform: string;
  domain: string | null;
  status: string;
  createdAt: string;
  resolvedAt: string | null;
}

export default function ErrorsPage() {
  const router = useRouter();
  const [errors, setErrors] = useState<ErrorLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [filters, setFilters] = useState({
    type: '',
    platform: '',
    status: '',
    domain: '',
  });

  useEffect(() => {
    fetchErrors();
    fetchStats();
  }, [filters]);

  async function fetchErrors() {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.type) params.append('type', filters.type);
      if (filters.platform) params.append('platform', filters.platform);
      if (filters.status) params.append('status', filters.status);
      if (filters.domain) params.append('domain', filters.domain);

      const token = localStorage.getItem('admin_token');
      const response = await fetch(`/api/admin/errors?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        router.push('/admin/login');
        return;
      }

      const data = await response.json();
      setErrors(data.errors || []);
    } catch (error) {
      console.error('Failed to fetch errors:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchStats() {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch('/api/admin/errors/stats', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  }

  async function updateStatus(id: string, status: string, resolution?: string) {
    try {
      const token = localStorage.getItem('admin_token');
      await fetch(`/api/admin/errors/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, resolution }),
      });
      fetchErrors();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg text-white p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Error Logs</h1>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-dark-surface p-6 rounded-lg">
              <div className="text-2xl font-bold text-red-400">{stats.byStatus?.find((s: any) => s.status === 'NEW')?.count || 0}</div>
              <div className="text-gray-400">New Errors</div>
            </div>
            <div className="bg-dark-surface p-6 rounded-lg">
              <div className="text-2xl font-bold text-yellow-400">{stats.byStatus?.find((s: any) => s.status === 'INVESTIGATING')?.count || 0}</div>
              <div className="text-gray-400">Investigating</div>
            </div>
            <div className="bg-dark-surface p-6 rounded-lg">
              <div className="text-2xl font-bold text-emerald-400">{stats.byStatus?.find((s: any) => s.status === 'FIXED')?.count || 0}</div>
              <div className="text-gray-400">Fixed</div>
            </div>
            <div className="bg-dark-surface p-6 rounded-lg">
              <div className="text-2xl font-bold text-brand-purple">
                {stats.byPlatform?.reduce((sum: number, p: any) => sum + p.count, 0) || 0}
              </div>
              <div className="text-gray-400">Total Errors</div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-dark-surface p-4 rounded-lg mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Domain"
            value={filters.domain}
            onChange={(e) => setFilters({ ...filters, domain: e.target.value })}
            className="bg-dark-bg border border-dark-border rounded px-4 py-2"
          />
          <select
            value={filters.platform}
            onChange={(e) => setFilters({ ...filters, platform: e.target.value })}
            className="bg-dark-bg border border-dark-border rounded px-4 py-2"
          >
            <option value="">All Platforms</option>
            <option value="WEB_EXTENSION">Extension</option>
            <option value="MOBILE_APP">Mobile</option>
            <option value="API">API</option>
            <option value="SCRAPER">Scraper</option>
          </select>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="bg-dark-bg border border-dark-border rounded px-4 py-2"
          >
            <option value="">All Types</option>
            <option value="API_ERROR">API Error</option>
            <option value="SCRAPING_ERROR">Scraping Error</option>
            <option value="CODE_PROCESSING_ERROR">Code Processing</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="bg-dark-bg border border-dark-border rounded px-4 py-2"
          >
            <option value="">All Status</option>
            <option value="NEW">New</option>
            <option value="INVESTIGATING">Investigating</option>
            <option value="FIXED">Fixed</option>
          </select>
        </div>

        {/* Errors List */}
        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="bg-dark-surface rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-dark-bg">
                <tr>
                  <th className="px-6 py-3 text-left">Type</th>
                  <th className="px-6 py-3 text-left">Message</th>
                  <th className="px-6 py-3 text-left">Platform</th>
                  <th className="px-6 py-3 text-left">Domain</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-left">Date</th>
                  <th className="px-6 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {errors.map((error) => (
                  <tr key={error.id} className="border-t border-dark-border">
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs">
                        {error.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-md truncate" title={error.message}>
                        {error.message}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-brand-purple/20 text-brand-purple rounded text-xs">
                        {error.platform}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {error.domain || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          error.status === 'NEW'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : error.status === 'FIXED'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-gray-500/20 text-gray-400'
                        }`}
                      >
                        {error.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {new Date(error.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={error.status}
                        onChange={(e) => updateStatus(error.id, e.target.value)}
                        className="bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm"
                      >
                        <option value="NEW">New</option>
                        <option value="INVESTIGATING">Investigating</option>
                        <option value="FIXED">Fixed</option>
                        <option value="WONT_FIX">Won't Fix</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {errors.length === 0 && (
              <div className="text-center py-12 text-gray-400">No errors found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}




















