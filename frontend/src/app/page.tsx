'use client';

import { useEffect, useState } from 'react';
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
    return <div className="min-h-screen flex items-center justify-center">Yuklanmoqda...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Instagram CRM</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/products" className="text-gray-700 hover:text-gray-900 px-3 py-2">
                Mahsulotlar
              </Link>
              <Link href="/orders" className="text-gray-700 hover:text-gray-900 px-3 py-2">
                Buyurtmalar
              </Link>
              <Link href="/chat" className="text-gray-700 hover:text-gray-900 px-3 py-2">
                AI Chat Test
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Jami buyurtmalar" value={stats?.total || 0} color="blue" />
          <StatCard title="Kutilmoqda" value={stats?.pending || 0} color="yellow" />
          <StatCard title="Tasdiqlangan" value={stats?.confirmed || 0} color="green" />
          <StatCard title="Yetkazilmoqda" value={stats?.shipped || 0} color="purple" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Jarayonda" value={stats?.processing || 0} color="orange" />
          <StatCard title="Yetkazib berildi" value={stats?.delivered || 0} color="green" />
          <StatCard title="Bekor qilindi" value={stats?.cancelled || 0} color="red" />
          <StatCard
            title="Jami daromad"
            value={`${(stats?.totalRevenue || 0).toLocaleString()} so'm`}
            color="blue"
          />
        </div>
      </main>
    </div>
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
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-sm font-medium text-gray-500 mb-2">{title}</h3>
      <p className={`text-3xl font-bold text-white ${colorClasses[color as keyof typeof colorClasses]} inline-block px-4 py-2 rounded`}>
        {value}
      </p>
    </div>
  );
}
