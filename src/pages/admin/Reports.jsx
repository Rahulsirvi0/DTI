// src/pages/admin/Reports.jsx
import React, { useState, useEffect } from 'react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Download, TrendingUp, TrendingDown } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Skeleton'
import { useToast } from '../../context/ToastContext'

const Reports = () => {
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('week')
  const { addToast } = useToast()

  const salesData = [
    { day: 'Mon', orders: 45, revenue: 12500 },
    { day: 'Tue', orders: 52, revenue: 14800 },
    { day: 'Wed', orders: 61, revenue: 17200 },
    { day: 'Thu', orders: 78, revenue: 21500 },
    { day: 'Fri', orders: 95, revenue: 26800 },
    { day: 'Sat', orders: 58, revenue: 16400 },
    { day: 'Sun', orders: 42, revenue: 11800 }
  ]

  const topItems = [
    { name: 'Margherita Pizza', sales: 342, revenue: 102258 },
    { name: 'Chicken Burger', sales: 289, revenue: 57511 },
    { name: 'Cold Coffee', sales: 245, revenue: 31605 },
    { name: 'Veg Biryani', sales: 198, revenue: 49302 },
    { name: 'French Fries', sales: 167, revenue: 16533 }
  ]

  const hourlyData = [
    { hour: '11 AM', orders: 23 },
    { hour: '12 PM', orders: 58 },
    { hour: '1 PM', orders: 89 },
    { hour: '2 PM', orders: 67 },
    { hour: '3 PM', orders: 34 }
  ]

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000)
  }, [])

  const handleExport = () => {
    addToast('Report exported successfully', 'success')
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">Track your canteen performance</p>
        </div>
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="year">Last Year</option>
          </select>
          <Button onClick={handleExport} variant="outline" className="flex items-center gap-2">
            <Download size={18} />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Daily Sales Trend</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Line yAxisId="left" type="monotone" dataKey="orders" stroke="#6366f1" name="Orders" />
                <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#10b981" name="Revenue (₹)" />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Peak Hours</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="orders" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Top Selling Items</h3>
        </CardHeader>
        <CardBody>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Item</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Units Sold</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Revenue</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {topItems.map((item, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{item.name}</td>
                    <td className="px-4 py-3 text-gray-600">{item.sales}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">₹{item.revenue.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-green-600">
                        <TrendingUp size={16} />
                        +{Math.floor(Math.random() * 20) + 5}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardBody className="text-center">
            <p className="text-2xl font-bold text-indigo-600">₹{(Math.random() * 50000 + 20000).toFixed(0)}</p>
            <p className="text-sm text-gray-500 mt-1">Projected Revenue (Next Week)</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="text-center">
            <p className="text-2xl font-bold text-indigo-600">{Math.floor(Math.random() * 100 + 50)}%</p>
            <p className="text-sm text-gray-500 mt-1">Customer Satisfaction</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="text-center">
            <p className="text-2xl font-bold text-indigo-600">{Math.floor(Math.random() * 30 + 15)} min</p>
            <p className="text-sm text-gray-500 mt-1">Average Wait Time</p>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

export default Reports