// src/pages/StudentDashboard.jsx
import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Clock, ShoppingBag, History, TrendingUp, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

import { getOrders } from '../services/orderService'
import { getSlots } from '../services/slotService'

import { StatsCard } from '../components/ui/StatsCard'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'

const StudentDashboard = () => {
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState([])

  const [stats, setStats] = useState({
    totalOrders: 0,
    activeOrder: null,
    upcomingSlot: null,
    totalSpent: 0
  })

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {

        const orders = await getOrders(user?.id)
        const slots = await getSlots()

        const activeOrder = orders.find(
          o => o.status === 'pending' || o.status === 'preparing'
        )

        const nextSlot = slots.find(
          slot => slot.booked_students < slot.max_students
        )

        setStats({
          totalOrders: orders.length,
          activeOrder: activeOrder || null,
          upcomingSlot: nextSlot || null,
          totalSpent: orders.reduce((sum, o) => sum + (o.total || 0), 0)
        })

      } catch (error) {
        console.error("Dashboard load error:", error)
      }

      setLoading(false)
    }

    if (user) {
      fetchDashboardData()
    }

  }, [user])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <p className="text-gray-600 mt-1">Here's what's happening with your orders today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard title="Total Orders" value={stats.totalOrders} icon={ShoppingBag} color="indigo" />
        <StatsCard title="Total Spent" value={`₹${stats.totalSpent}`} icon={TrendingUp} color="purple" />
        <StatsCard title="Active Orders" value={stats.activeOrder ? 1 : 0} icon={Clock} color="blue" />
      </div>

      {stats.activeOrder && (
        <Card>
          <CardHeader>
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Clock className="text-indigo-600" />
              Active Order
            </h3>
          </CardHeader>
          <CardBody>
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <p className="text-sm text-gray-500">Order ID: {stats.activeOrder.id}</p>
                <p className="text-2xl font-bold text-gray-900">Token: {stats.activeOrder.tokenNumber}</p>
                <p className="text-gray-600">Status: {stats.activeOrder.status}</p>
              </div>
              <Link to={`/token/${stats.activeOrder.id}`}>
                <Button variant="primary">View Token</Button>
              </Link>
            </div>
          </CardBody>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-xl font-semibold">Quick Actions</h3>
          </CardHeader>
          <CardBody className="space-y-3">
            <Link to="/menu">
              <Button variant="primary" className="w-full">Browse Menu →</Button>
            </Link>
            <Link to="/slots">
              <Button variant="outline" className="w-full">Book a Time Slot →</Button>
            </Link>
            <Link to="/history">
              <Button variant="ghost" className="w-full">View Order History</Button>
            </Link>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-xl font-semibold">Next Available Slot</h3>
          </CardHeader>
          <CardBody>
            {stats.upcomingSlot ? (
              <div className="text-center py-6">
                <Clock size={48} className="mx-auto text-indigo-600 mb-3" />
                <p className="text-2xl font-bold text-gray-900">{stats.upcomingSlot.time}</p>
                <p className="text-gray-600 mt-2">{stats.upcomingSlot.capacity - stats.upcomingSlot.booked} seats available</p>
                <Link to="/slots">
                  <Button variant="outline" className="mt-4">Book Now</Button>
                </Link>
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No slots available today</p>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h3 className="text-xl font-semibold">Recent Orders</h3>
        </CardHeader>
        <CardBody>
          {orders.slice(0, 3).map((order) => (
            <div key={order.id} className="flex justify-between items-center py-3 border-b last:border-0">
              <div>
                <p className="font-medium">{order.id}</p>
                <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="text-right">
                <p className="font-bold">₹{order.total}</p>
                <p className="text-sm capitalize text-indigo-600">{order.status}</p>
              </div>
            </div>
          ))}
          <Link to="/history" className="mt-4 inline-flex items-center text-indigo-600 hover:text-indigo-700">
            View All Orders <ArrowRight size={16} className="ml-1" />
          </Link>
        </CardBody>
      </Card>
    </div>
  )
}

export default StudentDashboard