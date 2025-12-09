'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BarChart3, 
  AlertTriangle, 
  TrendingUp, 
  Users, 
  Globe,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  LogOut,
  Eye,
  DollarSign,
  Zap
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface DashboardStats {
  visits: { total: number; today: number; week: number };
  errors: { total: number; new: number };
  opportunities: { total: number; highPriority: number };
  topMerchants: { domain: string; visits: number }[];
  recentErrors: any[];
}

interface DomainVisit {
  domain: string;
  visits: number;
  promoFieldDetections: number;
  merchantId?: string;
  merchantName?: string;
  hasAffiliate: boolean;
  affiliateStatus?: string;
  opportunityStatus?: string;
  priorityScore: number;
}

interface Opportunity {
  id: string;
  domain: string;
  merchantName?: string;
  totalVisits: number;
  checkoutVisits: number;
  codeAttempts: number;
  priorityScore: number;
  status: string;
  hasKnownProgram: boolean;
  affiliateNetwork?: string;
  potentialMonthlyRevenue: number;
}

interface ErrorLog {
  id: string;
  type: string;
  message: string;
  platform: string;
  domain?: string;
  status: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'visits' | 'opportunities' | 'errors'>('dashboard');
  
  // Data
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [domainVisits, setDomainVisits] = useState<DomainVisit[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [errors, setErrors] = useState<ErrorLog[]>([]);
  
  // Auth state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSetup, setIsSetup] = useState(false);

  useEffect(() => {
    // Check for existing token
    const savedToken = localStorage.getItem('admin_token');
    if (savedToken) {
      setToken(savedToken);
      verifyToken(savedToken);
    } else {
      setLoading(false);
    }
  }, []);

  async function verifyToken(t: string) {
    try {
      const res = await fetch(`${API_URL}/api/admin/me`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.ok) {
        setIsAuthenticated(true);
        setToken(t);
        loadData(t);
      } else {
        localStorage.removeItem('admin_token');
      }
    } catch {
      localStorage.removeItem('admin_token');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');

    try {
      const endpoint = isSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name: email.split('@')[0] }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('admin_token', data.token);
        setToken(data.token);
        setIsAuthenticated(true);
        loadData(data.token);
      } else {
        setAuthError(data.error || 'Login failed');
        if (data.error?.includes('already exists')) {
          setIsSetup(false);
        }
      }
    } catch {
      setAuthError('Connection error');
    }
  }

  function handleLogout() {
    localStorage.removeItem('admin_token');
    setToken(null);
    setIsAuthenticated(false);
  }

  async function loadData(t: string) {
    try {
      const headers = { Authorization: `Bearer ${t}` };

      const [statsRes, visitsRes, oppsRes, errorsRes] = await Promise.all([
        fetch(`${API_URL}/api/admin/dashboard/stats`, { headers }),
        fetch(`${API_URL}/api/admin/visits/by-domain?days=30`, { headers }),
        fetch(`${API_URL}/api/admin/opportunities?limit=50&sortBy=priorityScore&sortOrder=desc`, { headers }),
        fetch(`${API_URL}/api/admin/errors?limit=50&status=NEW`, { headers }),
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (visitsRes.ok) {
        const data = await visitsRes.json();
        setDomainVisits(data.domains || []);
      }
      if (oppsRes.ok) {
        const data = await oppsRes.json();
        setOpportunities(data.opportunities || []);
      }
      if (errorsRes.ok) {
        const data = await errorsRes.json();
        setErrors(data.errors || []);
      }
    } catch (e) {
      console.error('Error loading data:', e);
    }
  }

  async function updateOpportunityStatus(id: string, status: string) {
    try {
      await fetch(`${API_URL}/api/admin/opportunities/${id}`, {
        method: 'PATCH',
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      loadData(token!);
    } catch (e) {
      console.error('Error updating opportunity:', e);
    }
  }

  async function updateErrorStatus(id: string, status: string) {
    try {
      await fetch(`${API_URL}/api/admin/errors/${id}`, {
        method: 'PATCH',
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      loadData(token!);
    } catch (e) {
      console.error('Error updating error:', e);
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    );
  }

  // Login form
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-md border border-gray-700">
          <h1 className="text-2xl font-bold text-white mb-2">🔐 Admin Dashboard</h1>
          <p className="text-gray-400 mb-6">ThriftShop Analytics & Logs</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-purple-500 outline-none"
                placeholder="admin@thriftshop.me"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-purple-500 outline-none"
                placeholder="••••••••"
                required
              />
            </div>
            
            {authError && (
              <div className="bg-red-500/20 border border-red-500/30 text-red-300 px-4 py-2 rounded-lg text-sm">
                {authError}
              </div>
            )}
            
            <button
              type="submit"
              className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition"
            >
              {isSetup ? 'Create Admin Account' : 'Login'}
            </button>
            
            <button
              type="button"
              onClick={() => setIsSetup(!isSetup)}
              className="w-full text-gray-400 text-sm hover:text-white transition"
            >
              {isSetup ? '← Back to login' : 'First time? Create admin account →'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Main dashboard
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">🏷️ ThriftShop Admin</h1>
            <p className="text-sm text-gray-400">Analytics & Affiliate Opportunities</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => loadData(token!)}
              className="p-2 text-gray-400 hover:text-white transition"
              title="Refresh"
            >
              <RefreshCw size={20} />
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <nav className="bg-gray-800 border-b border-gray-700 px-6">
        <div className="flex gap-1">
          {[
            { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
            { id: 'visits', icon: Globe, label: 'Visits' },
            { id: 'opportunities', icon: TrendingUp, label: 'Opportunities' },
            { id: 'errors', icon: AlertTriangle, label: 'Errors', href: '/admin/errors' },
            { id: 'conversions', icon: DollarSign, label: 'Conversions', href: '/admin/conversions' },
          ].map((tab) => 
            (tab as any).href ? (
              <Link
                key={tab.id}
                href={(tab as any).href}
                className={`
                  flex items-center gap-2 px-4 py-3 border-b-2 transition
                  border-transparent text-gray-400 hover:text-white
                `}
              >
                <tab.icon size={18} />
                {tab.label}
              </Link>
            ) : (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`
                  flex items-center gap-2 px-4 py-3 border-b-2 transition
                  ${activeTab === tab.id 
                    ? 'border-purple-500 text-purple-400' 
                    : 'border-transparent text-gray-400 hover:text-white'}
                `}
              >
                <tab.icon size={18} />
                {tab.label}
                {tab.id === 'errors' && stats?.errors?.new && stats.errors.new > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {stats.errors.new}
                  </span>
                )}
              </button>
            )
          )}
        </div>
      </nav>

      {/* Content */}
      <main className="p-6">
        {activeTab === 'dashboard' && stats && (
          <DashboardTab stats={stats} />
        )}
        {activeTab === 'visits' && (
          <VisitsTab visits={domainVisits} />
        )}
        {activeTab === 'opportunities' && (
          <OpportunitiesTab 
            opportunities={opportunities} 
            onUpdateStatus={updateOpportunityStatus}
          />
        )}
        {activeTab === 'errors' && (
          <ErrorsTab 
            errors={errors} 
            onUpdateStatus={updateErrorStatus}
          />
        )}
      </main>
    </div>
  );
}

// ============================================
// DASHBOARD TAB
// ============================================

function DashboardTab({ stats }: { stats: DashboardStats }) {
  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Eye}
          label="Total Visits"
          value={stats.visits.total.toLocaleString()}
          subtext={`${stats.visits.today} today`}
          color="blue"
        />
        <StatCard
          icon={Clock}
          label="This Week"
          value={stats.visits.week.toLocaleString()}
          subtext="visits"
          color="green"
        />
        <StatCard
          icon={AlertTriangle}
          label="New Errors"
          value={stats.errors.new.toString()}
          subtext={`${stats.errors.total} total`}
          color="red"
        />
        <StatCard
          icon={DollarSign}
          label="High Priority"
          value={stats.opportunities.highPriority.toString()}
          subtext="affiliate opportunities"
          color="purple"
        />
      </div>

      {/* Top merchants */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold mb-4">🏪 Top Visited Merchants</h3>
          <div className="space-y-3">
            {stats.topMerchants.map((m, i) => (
              <div key={m.domain} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-gray-500 w-6">{i + 1}.</span>
                  <span className="text-white">{m.domain}</span>
                </div>
                <span className="text-gray-400">{m.visits.toLocaleString()} visits</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold mb-4">🚨 Recent Errors</h3>
          <div className="space-y-3">
            {stats.recentErrors.slice(0, 5).map((e) => (
              <div key={e.id} className="flex items-start gap-3">
                <span className="text-red-400 mt-1">•</span>
                <div>
                  <div className="text-sm text-white">{e.type}</div>
                  <div className="text-xs text-gray-400 truncate max-w-xs">{e.message}</div>
                  <div className="text-xs text-gray-500">{e.platform} • {e.domain || 'unknown'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtext, color }: {
  icon: any;
  label: string;
  value: string;
  subtext: string;
  color: 'blue' | 'green' | 'red' | 'purple';
}) {
  const colors = {
    blue: 'bg-blue-500/20 text-blue-400',
    green: 'bg-emerald-500/20 text-emerald-400',
    red: 'bg-red-500/20 text-red-400',
    purple: 'bg-purple-500/20 text-purple-400',
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg ${colors[color]}`}>
          <Icon size={20} />
        </div>
        <span className="text-gray-400">{label}</span>
      </div>
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-sm text-gray-500">{subtext}</div>
    </div>
  );
}

// ============================================
// VISITS TAB
// ============================================

function VisitsTab({ visits }: { visits: DomainVisit[] }) {
  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <div className="p-4 border-b border-gray-700">
        <h3 className="font-semibold">Merchant Visits (Last 30 days)</h3>
        <p className="text-sm text-gray-400">Sorted by visit count. Shows affiliate status.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-700/50">
            <tr>
              <th className="text-left px-4 py-3 text-sm text-gray-400">Domain</th>
              <th className="text-right px-4 py-3 text-sm text-gray-400">Visits</th>
              <th className="text-right px-4 py-3 text-sm text-gray-400">Promo Fields</th>
              <th className="text-center px-4 py-3 text-sm text-gray-400">Affiliate</th>
              <th className="text-center px-4 py-3 text-sm text-gray-400">Priority</th>
              <th className="text-center px-4 py-3 text-sm text-gray-400">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {visits.map((v) => (
              <tr key={v.domain} className="hover:bg-gray-700/50">
                <td className="px-4 py-3">
                  <div className="font-medium">{v.domain}</div>
                  {v.merchantName && (
                    <div className="text-xs text-gray-500">{v.merchantName}</div>
                  )}
                </td>
                <td className="px-4 py-3 text-right">{v.visits.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">{v.promoFieldDetections}</td>
                <td className="px-4 py-3 text-center">
                  {v.hasAffiliate ? (
                    <span className="text-emerald-400">✓ Active</span>
                  ) : v.opportunityStatus === 'APPLIED' ? (
                    <span className="text-yellow-400">⏳ Pending</span>
                  ) : (
                    <span className="text-gray-500">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`
                    px-2 py-1 rounded text-xs font-medium
                    ${v.priorityScore >= 70 ? 'bg-red-500/20 text-red-400' :
                      v.priorityScore >= 40 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-gray-600 text-gray-400'}
                  `}>
                    {v.priorityScore}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  {!v.hasAffiliate && v.priorityScore >= 30 && (
                    <span className="text-purple-400 text-sm">💰 Apply!</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================
// OPPORTUNITIES TAB
// ============================================

function OpportunitiesTab({ opportunities, onUpdateStatus }: { 
  opportunities: Opportunity[];
  onUpdateStatus: (id: string, status: string) => void;
}) {
  const statusColors: Record<string, string> = {
    NOT_REVIEWED: 'bg-gray-600 text-gray-300',
    REVIEWING: 'bg-blue-500/20 text-blue-400',
    APPLIED: 'bg-yellow-500/20 text-yellow-400',
    APPROVED: 'bg-emerald-500/20 text-emerald-400',
    REJECTED: 'bg-red-500/20 text-red-400',
    NOT_AVAILABLE: 'bg-gray-500/20 text-gray-400',
    LOW_PRIORITY: 'bg-gray-500/20 text-gray-400',
  };

  return (
    <div className="space-y-4">
      <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
        <h3 className="font-semibold text-purple-300 mb-2">💡 Recommendation</h3>
        <p className="text-sm text-gray-300">
          Focus on merchants with Priority Score ≥ 50 and high checkout visits. 
          These users are ready to buy and trying to use promo codes!
        </p>
      </div>

      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700/50">
              <tr>
                <th className="text-left px-4 py-3 text-sm text-gray-400">Merchant</th>
                <th className="text-right px-4 py-3 text-sm text-gray-400">Visits</th>
                <th className="text-right px-4 py-3 text-sm text-gray-400">Checkouts</th>
                <th className="text-right px-4 py-3 text-sm text-gray-400">Code Attempts</th>
                <th className="text-center px-4 py-3 text-sm text-gray-400">Priority</th>
                <th className="text-right px-4 py-3 text-sm text-gray-400">Est. Revenue</th>
                <th className="text-center px-4 py-3 text-sm text-gray-400">Status</th>
                <th className="text-center px-4 py-3 text-sm text-gray-400">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {opportunities.map((o) => (
                <tr key={o.id} className="hover:bg-gray-700/50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{o.domain}</div>
                    {o.affiliateNetwork && (
                      <div className="text-xs text-gray-500">{o.affiliateNetwork}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">{o.totalVisits.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right">{o.checkoutVisits.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right">{o.codeAttempts.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`
                      px-2 py-1 rounded text-xs font-bold
                      ${o.priorityScore >= 70 ? 'bg-red-500 text-white' :
                        o.priorityScore >= 40 ? 'bg-yellow-500 text-black' :
                        'bg-gray-600 text-gray-300'}
                    `}>
                      {o.priorityScore}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-emerald-400">
                    €{o.potentialMonthlyRevenue.toFixed(0)}/mo
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded text-xs ${statusColors[o.status]}`}>
                      {o.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => onUpdateStatus(o.id, e.target.value)}
                      className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                    >
                      <option value="NOT_REVIEWED">Not Reviewed</option>
                      <option value="REVIEWING">Reviewing</option>
                      <option value="APPLIED">Applied</option>
                      <option value="APPROVED">Approved</option>
                      <option value="REJECTED">Rejected</option>
                      <option value="NOT_AVAILABLE">Not Available</option>
                      <option value="LOW_PRIORITY">Low Priority</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================
// ERRORS TAB
// ============================================

function ErrorsTab({ errors, onUpdateStatus }: { 
  errors: ErrorLog[];
  onUpdateStatus: (id: string, status: string) => void;
}) {
  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <div className="p-4 border-b border-gray-700 flex justify-between items-center">
        <div>
          <h3 className="font-semibold">Error Logs</h3>
          <p className="text-sm text-gray-400">User-reported errors from extension and apps</p>
        </div>
        <span className="text-red-400">{errors.length} new errors</span>
      </div>
      <div className="divide-y divide-gray-700">
        {errors.map((e) => (
          <div key={e.id} className="p-4 hover:bg-gray-700/50">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <span className={`
                  px-2 py-0.5 rounded text-xs font-medium
                  ${e.type.includes('FAILED') ? 'bg-red-500/20 text-red-400' :
                    e.type.includes('ERROR') ? 'bg-orange-500/20 text-orange-400' :
                    'bg-gray-600 text-gray-300'}
                `}>
                  {e.type}
                </span>
                <span className="text-xs text-gray-500">{e.platform}</span>
                {e.domain && <span className="text-xs text-gray-500">• {e.domain}</span>}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">
                  {new Date(e.createdAt).toLocaleString()}
                </span>
                <select
                  value={e.status}
                  onChange={(ev) => onUpdateStatus(e.id, ev.target.value)}
                  className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-xs"
                >
                  <option value="NEW">New</option>
                  <option value="INVESTIGATING">Investigating</option>
                  <option value="FIXED">Fixed</option>
                  <option value="WONT_FIX">Won't Fix</option>
                  <option value="DUPLICATE">Duplicate</option>
                </select>
              </div>
            </div>
            <p className="text-sm text-gray-300 break-all">{e.message}</p>
          </div>
        ))}
        {errors.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <CheckCircle size={48} className="mx-auto mb-4 text-emerald-400" />
            <p>No new errors! 🎉</p>
          </div>
        )}
      </div>
    </div>
  );
}




