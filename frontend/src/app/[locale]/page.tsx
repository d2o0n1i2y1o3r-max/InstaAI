'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { API_URL } from '@/lib/config';

interface Stats {
  total: number;
  pending: number;
  confirmed: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  totalRevenue: number;
}

export default function Home() {
  const t = useTranslations('dashboard');
  const navT = useTranslations('nav');
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/api/orders/stats/summary`);
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-900 dark:text-white">{t('loading')}</div>;
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{t('title')}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title={t('totalOrders')} value={stats?.total || 0} color="blue" />
        <StatCard title={t('pending')} value={stats?.pending || 0} color="yellow" />
        <StatCard title={t('confirmed')} value={stats?.confirmed || 0} color="green" />
        <StatCard title={t('shipped')} value={stats?.shipped || 0} color="purple" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title={t('processing')} value={stats?.processing || 0} color="orange" />
        <StatCard title={t('delivered')} value={stats?.delivered || 0} color="green" />
        <StatCard title={t('cancelled')} value={stats?.cancelled || 0} color="red" />
        <StatCard
          title={t('totalRevenue')}
          value={`${(stats?.totalRevenue || 0).toLocaleString()} so'm`}
          color="blue"
        />
      </div>

      <div className="mt-8">
        <div className="flex flex-wrap gap-4">
          <Link href="/products" className="text-blue-600 dark:text-blue-400 hover:underline">
            {navT('products')} →
          </Link>
          <Link href="/orders" className="text-blue-600 dark:text-blue-400 hover:underline">
            {navT('orders')} →
          </Link>
          <Link href="/chat" className="text-blue-600 dark:text-blue-400 hover:underline">
            {navT('chat')} →
          </Link>
        </div>
      </div>
    </main>
  );
}

function StatCard({ title, value, color }: { title: string; value: number | string; color: string }) {
  const colorClasses = {
    blue: 'bg-blue-500',
    yellow: 'bg-yellow-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 transition-colors">
      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{title}</h3>
      <p className={`text-3xl font-bold text-white ${colorClasses[color as keyof typeof colorClasses]} inline-block px-4 py-2 rounded`}>
        {value}
      </p>
    </div>
  );
}
