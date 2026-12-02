'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { API_URL } from '@/lib/config';

interface Order {
  _id: string;
  customerName: string;
  phone: string;
  product: {
    name: string;
    size?: string;
    color?: string;
  };
  address: string;
  totalPrice: number;
  status: string;
  deliveryType: string;
  createdAt: string;
  instagramUsername?: string;
}

export default function OrdersPage() {
  const t = useTranslations('orders');
  const navT = useTranslations('nav');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/api/orders`);
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await fetch(`${API_URL}/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      fetchOrders();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const filteredOrders = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-orange-100 text-orange-800',
    shipped: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };

  const statusLabels = {
    pending: t('filterPending'),
    confirmed: t('filterConfirmed'),
    processing: t('filterProcessing'),
    shipped: t('filterShipped'),
    delivered: t('filterDelivered'),
    cancelled: t('filterCancelled')
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-900 dark:text-white">{t('loading')}</div>;
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t('title')}</h2>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        >
          <option value="all">{t('filterAll')}</option>
          <option value="pending">{t('filterPending')}</option>
          <option value="confirmed">{t('filterConfirmed')}</option>
          <option value="processing">{t('filterProcessing')}</option>
          <option value="shipped">{t('filterShipped')}</option>
          <option value="delivered">{t('filterDelivered')}</option>
          <option value="cancelled">{t('filterCancelled')}</option>
        </select>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden transition-colors">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                {t('customer')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                {t('product')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                {t('address')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                {t('price')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                {t('status')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                {t('date')}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                {t('actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {filteredOrders.map((order) => (
              <tr key={order._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{order.customerName}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{order.phone}</div>
                  {order.instagramUsername && (
                    <div className="text-sm text-gray-400 dark:text-gray-500">@{order.instagramUsername}</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 dark:text-white">{order.product.name}</div>
                  {order.product.size && (
                    <div className="text-sm text-gray-500 dark:text-gray-400">O'lcham: {order.product.size}</div>
                  )}
                  {order.product.color && (
                    <div className="text-sm text-gray-500 dark:text-gray-400">Rang: {order.product.color}</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {order.address}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {order.totalPrice.toLocaleString()} so'm
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    statusColors[order.status as keyof typeof statusColors]
                  }`}>
                    {statusLabels[order.status as keyof typeof statusLabels]}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {new Date(order.createdAt).toLocaleDateString('uz-UZ')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="border rounded px-2 py-1 text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="pending">{t('filterPending')}</option>
                    <option value="confirmed">{t('filterConfirmed')}</option>
                    <option value="processing">{t('filterProcessing')}</option>
                    <option value="shipped">{t('filterShipped')}</option>
                    <option value="delivered">{t('filterDelivered')}</option>
                    <option value="cancelled">{t('filterCancelled')}</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
