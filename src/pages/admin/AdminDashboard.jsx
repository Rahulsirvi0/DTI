// src/pages/admin/AdminDashboard.jsx
import React, { useState, useEffect } from 'react'
import { DollarSign, ShoppingBag, Users, TrendingUp } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { StatsCard } from '../../components/ui/StatsCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Skeleton } from '../../components/ui/Skeleton'
import { normalizeCategory } from '../../utils/categoryUtils'
import { getMenuItems } from '../../services/menuService'
import { normalizeOrderSequenceData, readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']

const paymentLabelMap = {
  upi: 'UPI',
  card: 'Card',
  cash: 'Cash',
}

const getPaymentLabel = (method) => paymentLabelMap[method] || 'N/A'

const formatTimeAgo = (timestamp) => {
  const createdAt = new Date(timestamp).getTime()

  if (!Number.isFinite(createdAt) || createdAt <= 0) {
    return 'just now'
  }

  const diffMs = Date.now() - createdAt
  const diffMin = Math.max(1, Math.floor(diffMs / 60000))

  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`

  const diffHours = Math.floor(diffMin / 60)
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`

  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`
}

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalUsers: 0,
    avgOrderValue: 0
  })
  const [salesData, setSalesData] = useState([])
  const [categoryData, setCategoryData] = useState([])
  const [recentActivity, setRecentActivity] = useState([])

  useEffect(() => {
    let isMounted = true

    const loadDashboardData = async () => {
      const storedOrders = readStorage(STORAGE_KEYS.orders, [])
      const { normalizedOrders, changed } = normalizeOrderSequenceData(storedOrders)

      if (changed) {
        writeStorage(STORAGE_KEYS.orders, normalizedOrders)
      }

      const orders = [...normalizedOrders].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      const menuItems = await getMenuItems()
      const menuById = new Map(menuItems.map((item) => [String(item.id), item]))

      const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0)
      const uniqueUsers = new Set(orders.map((order) => order.userId).filter(Boolean)).size

      const now = new Date()
      const sevenDayBuckets = Array.from({ length: 7 }, (_, index) => {
        const day = new Date(now)
        day.setDate(now.getDate() - (6 - index))
        day.setHours(0, 0, 0, 0)

        return {
          key: day.toISOString().slice(0, 10),
          name: day.toLocaleDateString('en-US', { weekday: 'short' }),
          sales: 0,
        }
      })

      const salesByDate = new Map(sevenDayBuckets.map((bucket) => [bucket.key, bucket]))

      orders.forEach((order) => {
        const dateKey = new Date(order.createdAt || Date.now()).toISOString().slice(0, 10)
        const bucket = salesByDate.get(dateKey)

        if (bucket) {
          bucket.sales += Number(order.total || 0)
        }
      })

      const categoryCounts = {}

      orders.forEach((order) => {
        order.items?.forEach((orderItem) => {
          const menuItem = menuById.get(String(orderItem.id))
          const category = normalizeCategory(menuItem?.category || orderItem.category)
          categoryCounts[category] = (categoryCounts[category] || 0) + Number(orderItem.quantity || 1)
        })
      })

      const totalCategoryUnits = Object.values(categoryCounts).reduce((sum, value) => sum + value, 0)
      const pieData = totalCategoryUnits > 0
        ? Object.entries(categoryCounts).map(([name, count], index) => ({
            name,
            value: Math.round((count / totalCategoryUnits) * 100),
            color: COLORS[index % COLORS.length],
          }))
        : [{ name: 'No Data', value: 100, color: '#cbd5e1' }]

      const activity = orders.slice(0, 6).map((order) => ({
        action: `New order ${order.id} (${order.tokenNumber}) via ${getPaymentLabel(order.paymentMethod)}`,
        time: formatTimeAgo(order.createdAt),
      }))

      if (!isMounted) return

      setStats({
        totalRevenue,
        totalOrders: orders.length,
        totalUsers: uniqueUsers,
        avgOrderValue: orders.length ? Math.round(totalRevenue / orders.length) : 0,
      })

      setSalesData(sevenDayBuckets)
      setCategoryData(pieData)
      setRecentActivity(activity)
      setLoading(false)
    }

    loadDashboardData()

    const timer = window.setInterval(loadDashboardData, 5000)
    const handleStorage = () => {
      loadDashboardData()
    }

    window.addEventListener('storage', handleStorage)

    return () => {
      isMounted = false
      window.clearInterval(timer)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of canteen performance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="Total Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} icon={DollarSign} trend={12} color="green" />
        <StatsCard title="Total Orders" value={stats.totalOrders} icon={ShoppingBag} trend={8} color="blue" />
        <StatsCard title="Active Users" value={stats.totalUsers} icon={Users} trend={0} color="purple" />
        <StatsCard title="Avg Order Value" value={`₹${stats.avgOrderValue}`} icon={TrendingUp} trend={0} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Weekly Sales Trend</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1' }} />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Sales by Category</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {categoryData.map(cat => (
                <div key={cat.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-sm text-gray-600">{cat.name} ({cat.value}%)</span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Recent Activity</h3>
        </CardHeader>
        <CardBody>
          {recentActivity.length === 0 ? (
            <p className="text-gray-500">No recent activity yet.</p>
          ) : (
            <div className="space-y-4">
              {recentActivity.map((activity, i) => (
                <div key={`${activity.action}-${i}`} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="text-gray-700">{activity.action}</span>
                  </div>
                  <span className="text-sm text-gray-400">{activity.time}</span>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

export default AdminDashboard