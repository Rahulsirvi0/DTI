// src/pages/OrderHistory.jsx
import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Clock, CheckCircle, Package, XCircle, Wallet } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { normalizeOrderSequenceData, readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage'

const paymentLabelMap = {
  upi: 'UPI',
  card: 'Card',
  cash: 'Cash on Pickup'
}

const getPaymentLabel = (method) => paymentLabelMap[method] || 'Not specified'

const statusConfig = {
  pending: { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50', label: 'Pending' },
  preparing: { icon: Package, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Preparing' },
  completed: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Completed' },
  cancelled: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Cancelled' }
}

const OrderHistory = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    setTimeout(() => {
      const storedOrders = readStorage(STORAGE_KEYS.orders, [])
      const { normalizedOrders, changed } = normalizeOrderSequenceData(storedOrders)

      if (changed) {
        writeStorage(STORAGE_KEYS.orders, normalizedOrders)
      }

      const userOrders = normalizedOrders.filter(o => o.userId === user?.id).reverse()
      setOrders(userOrders)
      setLoading(false)
    }, 800)
  }, [user])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center gap-4">
            <Link to="/menu">
              <Button variant="ghost" className="p-2">
                <ArrowLeft size={20} />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Order History</h1>
              <p className="text-gray-600 mt-1">View all your past orders</p>
            </div>
          </div>

          {orders.length === 0 ? (
            <Card>
              <CardBody className="text-center py-12">
                <p className="text-gray-500 text-lg">No orders found</p>
                <Link to="/menu">
                  <Button variant="primary" className="mt-4">Start Ordering</Button>
                </Link>
              </CardBody>
            </Card>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const StatusIcon = statusConfig[order.status]?.icon || Clock
                const statusInfo = statusConfig[order.status] || statusConfig.pending
                return (
                  <Card key={order.id} hover>
                    <CardBody className="p-6">
                      <div className="flex justify-between items-start flex-wrap gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Order ID</p>
                          <p className="font-semibold text-gray-900">{order.id}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Token Number</p>
                          <p className="font-semibold text-indigo-600 text-lg">{order.tokenNumber}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Pickup Time</p>
                          <p className="font-semibold text-gray-900">{order.slotTime}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Payment</p>
                          <p className="font-semibold text-gray-900 inline-flex items-center gap-1">
                            <Wallet size={14} />
                            {getPaymentLabel(order.paymentMethod)}
                          </p>
                        </div>
                        <div>
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusInfo.bg} ${statusInfo.color}`}>
                            <StatusIcon size={14} />
                            {statusInfo.label}
                          </span>
                        </div>
                      </div>
                      
                      <div className="border-t border-gray-100 pt-4">
                        <p className="text-sm text-gray-500 mb-2">Items Ordered</p>
                        <div className="space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>{item.name} x{item.quantity}</span>
                              <span className="text-gray-600">₹{item.price * item.quantity}</span>
                            </div>
                          ))}
                        </div>
                        <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between">
                          <span className="font-semibold">Total Paid</span>
                          <span className="font-bold text-indigo-600">₹{order.total}</span>
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-3 border-t border-gray-100">
                        <p className="text-xs text-gray-400">Ordered on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}</p>
                      </div>
                    </CardBody>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrderHistory