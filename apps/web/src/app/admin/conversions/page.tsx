'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Conversion {
  id: string;
  domain: string;
  merchant: { name: string; domain: string; logo: string } | null;
  platform: string;
  code: { code: string; discount: string } | null;
  orderValue: number | null;
  savings: number | null;
  hadAffiliateCookie: boolean;
  detectionMethod: string;
  status: string;
  country: string | null;
  deviceType: string | null;
  createdAt: string;
  reviewedAt: string | null;
  notes: string | null;
}

export default function ConversionsPage() {
  const router = useRouter();
  const [conversions, setConversations] = useState<Conversion[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [filters, setFilters] = useState({
    domain: '',
    platform: '',
    status: '',
    hadCookie: '',
  });

  useEffect(() => {
    fetchConversions();
    fetchStats();
  }, [filters]);

  async function fetchConversions() {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.domain) params.append('domain', filters.domain);
      if (filters.platform) params.append('platform', filters.platform);
      if (filters.status) params.append('status', filters.status);
      if (filters.hadCookie) params.append('hadCookie', filters.hadCookie);

      const token = localStorage.getItem('admin_token');
      const response = await fetch(`/api/admin/conversions?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        router.push('/admin/login');
        return;
      }

      const data = await response.json();
      setConversations(data.conversions || []);
    } catch (error) {
      console.error('Failed to fetch conversions:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchStats() {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch('/api/admin/conversions/stats', {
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

  async function updateStatus(id: string, status: string, notes?: string) {
    try {
      const token = localStorage.getItem('admin_token');
      await fetch(`/api/admin/conversions/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, notes }),
      });
      fetchConversions();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg text-white p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Conversion Logs</h1>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-dark-surface p-6 rounded-lg">
              <div className="text-2xl font-bold text-brand-purple">{stats.total}</div>
              <div className="text-gray-400">Total Conversions</div>
            </div>
            <div className="bg-dark-surface p-6 rounded-lg">
              <div className="text-2xl font-bold text-red-400">{stats.withoutCookie}</div>
              <div className="text-gray-400">Without Cookie</div>
            </div>
            <div className="bg-dark-surface p-6 rounded-lg">
              <div className="text-2xl font-bold text-emerald-400">
                {stats.cookieRate.toFixed(1)}%
              </div>
              <div className="text-gray-400">Cookie Rate</div>
            </div>
            <div className="bg-dark-surface p-6 rounded-lg">
              <div className="text-2xl font-bold text-amber-400">
                €{stats.estimatedLostRevenue.toFixed(2)}
              </div>
              <div className="text-gray-400">Lost Revenue</div>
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
            <option value="WEBSITE">Website</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="bg-dark-bg border border-dark-border rounded px-4 py-2"
          >
            <option value="">All Status</option>
            <option value="NEW">New</option>
            <option value="VERIFIED">Verified</option>
            <option value="FALSE_POSITIVE">False Positive</option>
            <option value="RESOLVED">Resolved</option>
          </select>
          <select
            value={filters.hadCookie}
            onChange={(e) => setFilters({ ...filters, hadCookie: e.target.value })}
            className="bg-dark-bg border border-dark-border rounded px-4 py-2"
          >
            <option value="">All</option>
            <option value="false">Without Cookie</option>
            <option value="true">With Cookie</option>
          </select>
        </div>

        {/* Conversions List */}
        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="bg-dark-surface rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-dark-bg">
                <tr>
                  <th className="px-6 py-3 text-left">Domain</th>
                  <th className="px-6 py-3 text-left">Platform</th>
                  <th className="px-6 py-3 text-left">Code</th>
                  <th className="px-6 py-3 text-left">Order Value</th>
                  <th className="px-6 py-3 text-left">Cookie</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-left">Date</th>
                  <th className="px-6 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {conversions.map((conv) => (
                  <tr key={conv.id} className="border-t border-dark-border">
                    <td className="px-6 py-4">
                      <div className="font-medium">{conv.domain}</div>
                      {conv.merchant && (
                        <div className="text-sm text-gray-400">{conv.merchant.name}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-brand-purple/20 text-brand-purple rounded text-xs">
                        {conv.platform}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {conv.code ? (
                        <code className="text-emerald-400">{conv.code.code}</code>
                      ) : (
                        <span className="text-gray-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {conv.orderValue ? `€${conv.orderValue.toFixed(2)}` : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {conv.hadAffiliateCookie ? (
                        <span className="text-emerald-400">✓ Yes</span>
                      ) : (
                        <span className="text-red-400">✗ No</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          conv.status === 'NEW'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : conv.status === 'VERIFIED'
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-gray-500/20 text-gray-400'
                        }`}
                      >
                        {conv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {new Date(conv.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={conv.status}
                        onChange={(e) => updateStatus(conv.id, e.target.value)}
                        className="bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm"
                      >
                        <option value="NEW">New</option>
                        <option value="VERIFIED">Verified</option>
                        <option value="FALSE_POSITIVE">False Positive</option>
                        <option value="RESOLVED">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {conversions.length === 0 && (
              <div className="text-center py-12 text-gray-400">No conversions found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}




















