// src/pages/admin/ManageOrders.jsx
import React, { useState, useEffect } from 'react'
import { Search, Filter } from 'lucide-react'
import { OrderTable } from '../../components/ui/OrderTable'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Skeleton'
import { useToast } from '../../context/ToastContext'
import { normalizeOrderSequenceData, readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage'

const getOrderSequence = (orderId) => {
  const match = String(orderId || '').match(/^ORD-(\d+)$/i)
  return match ? Number(match[1]) : 0
}

const sortByRecent = (orders = []) => {
  return [...orders].sort((a, b) => {
    const timeA = new Date(a?.createdAt || 0).getTime()
    const timeB = new Date(b?.createdAt || 0).getTime()

    if (timeA !== timeB) {
      return timeB - timeA
    }

    return getOrderSequence(b?.id) - getOrderSequence(a?.id)
  })
}

const ManageOrders = () => {
  const [orders, setOrders] = useState([])
  const [filteredOrders, setFilteredOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const { addToast } = useToast()

  useEffect(() => {
    let isMounted = true

    const loadOrders = () => {
      const storedOrders = readStorage(STORAGE_KEYS.orders, [])
      const { normalizedOrders, changed } = normalizeOrderSequenceData(storedOrders)

      if (changed) {
        writeStorage(STORAGE_KEYS.orders, normalizedOrders)
      }

      const sortedOrders = sortByRecent(normalizedOrders)

      if (!isMounted) return

      setOrders(sortedOrders)
      setFilteredOrders(sortedOrders)
      setLoading(false)
    }

    const bootTimer = window.setTimeout(loadOrders, 250)
    const refreshTimer = window.setInterval(loadOrders, 3000)

    return () => {
      isMounted = false
      window.clearTimeout(bootTimer)
      window.clearInterval(refreshTimer)
    }
  }, [])

  useEffect(() => {
    let filtered = orders
    if (statusFilter !== 'all') {
      filtered = filtered.filter(o => o.status === statusFilter)
    }
    if (searchTerm) {
      filtered = filtered.filter(o => 
        String(o.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(o.tokenNumber || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    setFilteredOrders(sortByRecent(filtered))
  }, [statusFilter, searchTerm, orders])

  const handleStatusChange = (orderId, newStatus) => {
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    )
    const sortedOrders = sortByRecent(updatedOrders)
    setOrders(sortedOrders)
    writeStorage(STORAGE_KEYS.orders, sortedOrders)
    addToast(`Order ${orderId} status updated to ${newStatus}`, 'success')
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
        <p className="text-gray-600 mt-1">View and manage all customer orders</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by Order ID or Token..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="preparing">Preparing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <Card>
        <CardBody className="p-0">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No orders found</p>
            </div>
          ) : (
            <OrderTable orders={filteredOrders} onStatusChange={handleStatusChange} isAdmin={true} />
          )}
        </CardBody>
      </Card>
    </div>
  )
}

export default ManageOrders