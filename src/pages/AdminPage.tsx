import { useCallback, useEffect, useId, useState } from 'react';
import {
  Download,
  Eye,
  Lock,
  LogOut,
  Search,
  Trash2,
  Users,
  Share2,
  GitBranch,
  Languages,
  Sparkles,
  X,
  Film,
  HardDrive,
  AlertTriangle,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import type {
  AdminGreetingRow,
  AdminStats,
  AdminVideoRow,
  GreetingTheme,
  Language,
} from '../types/greeting';

export function AdminPage() {
  const { t } = useLanguage();
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [greetings, setGreetings] = useState<AdminGreetingRow[]>([]);
  const [videos, setVideos] = useState<AdminVideoRow[]>([]);
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState<Language | 'all'>('all');
  const [themeFilter, setThemeFilter] = useState<GreetingTheme | 'all'>('all');
  const [selectedRow, setSelectedRow] = useState<AdminGreetingRow | null>(null);

  const passcodeId = useId();
  const searchId = useId();
  const tableCaptionId = useId();

  const fetchDashboardData = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (langFilter !== 'all') params.set('language', langFilter);
    if (themeFilter !== 'all') params.set('theme', themeFilter);

    const [statsRes, listRes, videosRes] = await Promise.all([
      fetch('/api/admin/stats'),
      fetch(`/api/admin/greetings?${params.toString()}`),
      fetch('/api/admin/videos'),
    ]);

    if (statsRes.status === 401 || listRes.status === 401) {
      setAuthenticated(false);
      return;
    }

    if (statsRes.ok) {
      setStats((await statsRes.json()) as AdminStats);
    }
    if (listRes.ok) {
      const data = (await listRes.json()) as { items: AdminGreetingRow[]; total: number };
      setGreetings(data.items);
    }
    if (videosRes.ok) {
      const vData = (await videosRes.json()) as { items: AdminVideoRow[] };
      setVideos(vData.items);
    }
  }, [search, langFilter, themeFilter]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/me')
      .then(async (res) => {
        if (!active) return;
        if (res.ok) {
          const data = (await res.json()) as { authenticated: boolean; email?: string };
          setAuthenticated(true);
          setAdminEmail(data.email || '');
        } else {
          setAuthenticated(false);
        }
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authenticated) {
      fetchDashboardData();
    }
  }, [authenticated, fetchDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      if (!res.ok) {
        setLoginError(t.admin.loginError);
        return;
      }
      const data = (await res.json()) as { email: string };
      setAuthenticated(true);
      setAdminEmail(data.email);
      setPasscode('');
    } catch {
      setLoginError(t.common.genericError);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setStats(null);
    setGreetings([]);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t.admin.table.confirmDelete)) return;
    const res = await fetch(`/api/admin/greetings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setSelectedRow(null);
      fetchDashboardData();
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    if (!window.confirm(t.admin.videos.confirmDelete)) return;
    const res = await fetch(`/api/admin/videos/${encodeURIComponent(videoId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      fetchDashboardData();
    }
  };

  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (langFilter !== 'all') params.set('language', langFilter);
    if (themeFilter !== 'all') params.set('theme', themeFilter);
    window.location.href = `/api/admin/export?${params.toString()}`;
  };

  if (authChecking) {
    return (
      <main className="py-20 px-4 text-center">
        <p className="text-sm font-medium text-[#541C2A]" role="status">
          {t.admin.loggingIn}
        </p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="py-12 sm:py-16 px-4 sm:px-6 max-w-md mx-auto w-full">
        <div className="rounded-3xl bg-[#FFFDF8] border border-[#C5A15B]/60 shadow-xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#541C2A]/10 text-[#541C2A] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-festival text-2xl sm:text-3xl font-bold text-[#541C2A]">
              {t.admin.loginTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#493326]/80">{t.admin.loginSubtitle}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor={passcodeId} className="block text-sm font-semibold text-[#541C2A] mb-1.5">
                {t.admin.passcodeLabel}
              </label>
              <input
                id={passcodeId}
                type="password"
                required
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={t.admin.passcodePlaceholder}
                className="w-full rounded-xl border border-[#C5A15B]/70 bg-white px-4 py-3 text-base text-[#493326] min-h-[48px]"
              />
            </div>

            {loginError && (
              <p role="alert" className="text-sm text-red-700 font-medium">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] py-3.5 text-sm font-bold min-h-[48px] transition-colors disabled:opacity-60"
            >
              {loggingIn ? t.admin.loggingIn : t.admin.loginButton}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const maxTrend = Math.max(1, ...(stats?.dailyTrends.map((d) => d.total) ?? [1]));

  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 max-w-6xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C5A15B]/35 pb-5">
        <div>
          <h1 className="font-festival text-3xl font-bold text-[#541C2A]">{t.admin.title}</h1>
          <p className="text-sm text-[#493326]/80">
            {t.admin.subtitle} • <span className="font-medium">{adminEmail}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          {stats && (
            <span className="inline-flex items-center rounded-full bg-[#541C2A]/10 text-[#541C2A] px-3 py-1 text-xs font-semibold">
              {t.admin.storageModeLabel}: {stats.storageMode}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#541C2A]/35 px-4 py-2 text-xs sm:text-sm font-semibold text-[#541C2A] hover:bg-[#541C2A]/5 min-h-[40px]"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{t.admin.logout}</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {stats && (
        <section aria-label="Campaign analytics" className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/50 p-4 space-y-1">
            <div className="flex items-center justify-between text-[#D58A24]">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#493326]/70">
                {t.admin.stats.totalGreetings}
              </span>
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="font-festival text-3xl font-bold text-[#541C2A]">{stats.totalGreetings}</p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/50 p-4 space-y-1">
            <div className="flex items-center justify-between text-[#D58A24]">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#493326]/70">
                {t.admin.stats.uniqueCreators}
              </span>
              <Users className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="font-festival text-3xl font-bold text-[#541C2A]">{stats.uniqueCreators}</p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/50 p-4 space-y-1">
            <div className="flex items-center justify-between text-[#D58A24]">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#493326]/70">
                {t.admin.stats.referralGreetings}
              </span>
              <GitBranch className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="font-festival text-3xl font-bold text-[#541C2A]">{stats.referralGreetings}</p>
            <p className="text-[11px] text-[#493326]/70">
              {t.admin.stats.originalGreetings}: {stats.originalGreetings}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/50 p-4 space-y-1">
            <div className="flex items-center justify-between text-[#D58A24]">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#493326]/70">
                {t.admin.stats.totalShares}
              </span>
              <Share2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="font-festival text-3xl font-bold text-[#541C2A]">{stats.totalShares}</p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/50 p-4 space-y-1 col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between text-[#D58A24]">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#493326]/70">
                {t.admin.stats.languageSplit}
              </span>
              <Languages className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-[#541C2A] pt-1">
              EN: {stats.byLanguage.en} • ಕನ್ನಡ: {stats.byLanguage.kn}
            </p>
          </div>
        </section>
      )}

      {/* Video Summary Cards */}
      {stats && (
        <section aria-label="Video analytics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/50 p-4 space-y-1">
            <div className="flex items-center justify-between text-[#D58A24]">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#493326]/70">
                {t.admin.videos.totalGenerated}
              </span>
              <Film className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="font-festival text-3xl font-bold text-[#541C2A]">
              {stats.videoStats?.totalGenerated ?? 0}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/50 p-4 space-y-1">
            <div className="flex items-center justify-between text-[#D58A24]">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#493326]/70">
                {t.admin.videos.totalFailed}
              </span>
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="font-festival text-3xl font-bold text-[#541C2A]">
              {stats.videoStats?.totalFailed ?? 0}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/50 p-4 space-y-1">
            <div className="flex items-center justify-between text-[#D58A24]">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#493326]/70">
                {t.admin.videos.storageUsage}
              </span>
              <HardDrive className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="font-festival text-3xl font-bold text-[#541C2A]">
              {((stats.videoStats?.totalStorageBytes ?? 0) / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        </section>
      )}

      {/* Charts: Daily Trends & Share Channels */}
      {stats && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/50 p-5 space-y-4">
            <h2 className="font-festival text-xl font-bold text-[#541C2A]">{t.admin.stats.trendsTitle}</h2>
            {stats.dailyTrends.length === 0 ? (
              <p className="text-sm text-[#493326]/70">{t.admin.stats.noData}</p>
            ) : (
              <div className="space-y-2.5">
                {stats.dailyTrends.slice(-7).map((day) => (
                  <div key={day.date} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-[#493326]">
                      <span>{day.date}</span>
                      <span>
                        {day.total} ({day.referral} referral)
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-[#C5A15B]/20 overflow-hidden">
                      <div
                        className="h-full bg-[#541C2A] rounded-full"
                        style={{ width: `${Math.round((day.total / maxTrend) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/50 p-5 space-y-4">
            <h2 className="font-festival text-xl font-bold text-[#541C2A]">
              {t.admin.stats.shareBreakdownTitle}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(stats.byShareMethod).map(([method, count]) => (
                <div key={method} className="rounded-xl bg-[#FDF9F0] border border-[#C5A15B]/35 p-3">
                  <span className="block text-xs uppercase tracking-wider text-[#493326]/70 font-semibold">
                    {method.replace('_', ' ')}
                  </span>
                  <span className="font-festival text-2xl font-bold text-[#541C2A]">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Search, Filters, Export & Table */}
      <section className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/55 p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 id={tableCaptionId} className="font-festival text-2xl font-bold text-[#541C2A]">
            {t.admin.table.title}
          </h2>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-5 py-2.5 text-sm font-semibold min-h-[44px]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t.admin.table.exportCsv}</span>
          </button>
        </div>

        {/* Search & Filters */}
        <search>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchDashboardData();
            }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <div className="relative">
              <label htmlFor={searchId} className="visually-hidden">
                {t.admin.table.searchPlaceholder}
              </label>
              <Search
                className="w-4 h-4 text-[#493326]/60 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.admin.table.searchPlaceholder}
                className="w-full rounded-xl border border-[#C5A15B]/60 bg-white pl-10 pr-3 py-2.5 text-sm min-h-[44px]"
              />
            </div>

            <select
              aria-label={t.admin.table.language}
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value as Language | 'all')}
              className="rounded-xl border border-[#C5A15B]/60 bg-white px-3.5 py-2.5 text-sm min-h-[44px]"
            >
              <option value="all">{t.admin.table.allLanguages}</option>
              <option value="en">English (en)</option>
              <option value="kn">ಕನ್ನಡ (kn)</option>
            </select>

            <select
              aria-label={t.admin.table.theme}
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value as GreetingTheme | 'all')}
              className="rounded-xl border border-[#C5A15B]/60 bg-white px-3.5 py-2.5 text-sm min-h-[44px]"
            >
              <option value="all">{t.admin.table.allThemes}</option>
              <option value="royal-temple">Royal Temple</option>
              <option value="lotus-garden">Lotus Garden</option>
              <option value="golden-celebration">Golden Celebration</option>
            </select>
          </form>
        </search>

        {/* Responsive Table */}
        <div
          tabIndex={0}
          role="region"
          aria-labelledby={tableCaptionId}
          className="admin-table-wrapper rounded-xl border border-[#C5A15B]/35"
        >
          {greetings.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#493326]/75">{t.admin.table.empty}</p>
          ) : (
            <table className="admin-responsive-table w-full text-left border-collapse text-sm">
              <thead className="bg-[#FDF9F0] border-b border-[#C5A15B]/40 text-xs uppercase tracking-wider text-[#541C2A]">
                <tr>
                  <th className="py-3 px-4 font-bold">{t.admin.table.sender}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.table.language}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.table.theme}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.table.referral}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.table.consent}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.table.shares}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.table.created}</th>
                  <th className="py-3 px-4 font-bold text-right">{t.admin.table.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C5A15B]/25">
                {greetings.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FDF9F0]/60">
                    <td data-label={t.admin.table.sender} className="py-3 px-4 font-semibold text-[#541C2A]">
                      {row.senderName}
                    </td>
                    <td data-label={t.admin.table.language} className="py-3 px-4">
                      {row.language === 'kn' ? 'ಕನ್ನಡ' : 'English'}
                    </td>
                    <td data-label={t.admin.table.theme} className="py-3 px-4 capitalize">
                      {row.theme.replace('-', ' ')}
                    </td>
                    <td data-label={t.admin.table.referral} className="py-3 px-4 text-xs">
                      {row.parentGreetingId
                        ? t.admin.table.referredBy.replace('{name}', row.parentSenderName || 'Parent')
                        : t.admin.table.original}
                    </td>
                    <td data-label={t.admin.table.consent} className="py-3 px-4 text-xs space-x-1.5">
                      <span className="inline-block rounded bg-emerald-100 text-emerald-800 px-2 py-0.5 font-medium">
                        {t.admin.table.photoConsentShort}
                      </span>
                      {row.futureCampaignConsent && (
                        <span className="inline-block rounded bg-amber-100 text-amber-800 px-2 py-0.5 font-medium">
                          {t.admin.table.futureConsentShort}
                        </span>
                      )}
                    </td>
                    <td data-label={t.admin.table.shares} className="py-3 px-4">
                      {row.shareCount}
                    </td>
                    <td data-label={t.admin.table.created} className="py-3 px-4 text-xs text-[#493326]/75">
                      {row.createdAt.slice(0, 10)}
                    </td>
                    <td data-label={t.admin.table.actions} className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelectedRow(row)}
                        aria-label={`${t.admin.table.inspect} ${row.senderName}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#C5A15B]/60 px-2.5 py-1.5 text-xs font-semibold text-[#541C2A] hover:bg-[#C5A15B]/15"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.admin.table.inspect}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row.id)}
                        aria-label={`${t.admin.table.delete} ${row.senderName}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.admin.table.delete}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Generated Videos Registry */}
      <section className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/55 p-5 space-y-4">
        <h2 className="font-festival text-2xl font-bold text-[#541C2A]">{t.admin.videos.registryTitle}</h2>
        <div className="admin-table-wrapper rounded-xl border border-[#C5A15B]/35">
          {videos.length === 0 ? (
            <p className="p-6 text-center text-sm text-[#493326]/75">{t.admin.videos.empty}</p>
          ) : (
            <table className="admin-responsive-table w-full text-left border-collapse text-sm">
              <thead className="bg-[#FDF9F0] border-b border-[#C5A15B]/40 text-xs uppercase tracking-wider text-[#541C2A]">
                <tr>
                  <th className="py-3 px-4 font-bold">{t.admin.table.sender}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.table.language}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.videos.aspectRatio}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.videos.status}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.videos.size}</th>
                  <th className="py-3 px-4 font-bold">{t.admin.table.created}</th>
                  <th className="py-3 px-4 font-bold text-right">{t.admin.table.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C5A15B]/25">
                {videos.map((v) => (
                  <tr key={v.id} className="hover:bg-[#FDF9F0]/60">
                    <td data-label={t.admin.table.sender} className="py-3 px-4 font-semibold text-[#541C2A]">
                      {v.senderName}
                    </td>
                    <td data-label={t.admin.table.language} className="py-3 px-4">
                      {v.language === 'kn' ? 'ಕನ್ನಡ' : 'English'}
                    </td>
                    <td data-label={t.admin.videos.aspectRatio} className="py-3 px-4">
                      {v.aspectRatio}
                    </td>
                    <td data-label={t.admin.videos.status} className="py-3 px-4 capitalize">
                      {v.status}
                    </td>
                    <td data-label={t.admin.videos.size} className="py-3 px-4">
                      {v.fileSizeBytes ? `${(v.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB` : '—'}
                    </td>
                    <td data-label={t.admin.table.created} className="py-3 px-4 text-xs text-[#493326]/75">
                      {v.createdAt.slice(0, 10)}
                    </td>
                    <td data-label={t.admin.table.actions} className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteVideo(v.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.admin.table.delete}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Inspect Record Modal (does not expose photograph unnecessarily) */}
      {selectedRow && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-modal-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#C5A15B] max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#C5A15B]/30 pb-3">
              <h3 id="inspect-modal-title" className="font-festival text-2xl font-bold text-[#541C2A]">
                {t.admin.modal.title}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                aria-label={t.admin.modal.close}
                className="p-2 rounded-full hover:bg-[#541C2A]/10 text-[#541C2A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <dl className="space-y-2.5 text-sm">
              <div>
                <dt className="text-xs font-semibold text-[#493326]/70">{t.admin.table.sender}</dt>
                <dd className="font-semibold text-[#541C2A]">{selectedRow.senderName}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#493326]/70">{t.admin.modal.campaign}</dt>
                <dd>{selectedRow.campaignName}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#493326]/70">{t.admin.modal.token}</dt>
                <dd className="font-mono text-xs break-all">{selectedRow.shareToken}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#493326]/70">{t.admin.modal.message}</dt>
                <dd className="rounded-xl bg-[#FDF9F0] p-3 border border-[#C5A15B]/35">
                  {selectedRow.greetingMessage}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <dt className="text-xs font-semibold text-[#493326]/70">{t.admin.modal.photoConsent}</dt>
                  <dd className="font-medium text-emerald-800">
                    {selectedRow.photoStorageConsent ? t.admin.modal.yes : t.admin.modal.no}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#493326]/70">{t.admin.modal.futureConsent}</dt>
                  <dd className="font-medium">
                    {selectedRow.futureCampaignConsent ? t.admin.modal.yes : t.admin.modal.no}
                  </dd>
                </div>
              </div>
            </dl>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#C5A15B]/30">
              <button
                type="button"
                onClick={() => handleDelete(selectedRow.id)}
                className="rounded-full border border-red-300 text-red-700 px-4 py-2 text-xs font-semibold hover:bg-red-50"
              >
                {t.admin.table.delete}
              </button>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="rounded-full bg-[#541C2A] text-[#FFF4DF] px-5 py-2 text-xs font-semibold"
              >
                {t.admin.modal.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
