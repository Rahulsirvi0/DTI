// src/pages/TokenConfirmation.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Download, CheckCircle, Clock, MapPin, Receipt, Printer, Wallet } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Card, CardBody } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { useToast } from '../context/ToastContext'
import { readStorage, STORAGE_KEYS } from '../utils/storage'

const paymentLabelMap = {
  upi: 'UPI',
  card: 'Card',
  cash: 'Cash on Pickup'
}

const getPaymentLabel = (method) => paymentLabelMap[method] || 'Not specified'

const TokenConfirmation = () => {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const { addToast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    const loadOrder = () => {
      setTimeout(() => {
        const orders = readStorage(STORAGE_KEYS.orders, [])
        const foundOrder = orders.find(o => o.id === id)
        console.log('Found order:', foundOrder)
        if (foundOrder) {
          setOrder(foundOrder)
        }
        setLoading(false)
      }, 500)
    }
    
    loadOrder()
  }, [id])

  const handleDownload = () => {
    const tokenHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Smart Canteen Token - ${order?.tokenNumber}</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
          }
          .token-card {
            background: white;
            border-radius: 20px;
            padding: 30px;
            max-width: 500px;
            margin: 0 auto;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            text-align: center;
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 15px;
            margin-bottom: 20px;
          }
          .token-number {
            font-size: 48px;
            font-weight: bold;
            margin: 20px 0;
            color: #667eea;
          }
          .details {
            text-align: left;
            margin: 20px 0;
            padding: 20px;
            background: #f7f7f7;
            border-radius: 10px;
          }
          .detail-row {
            margin: 10px 0;
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .items-list {
            margin: 15px 0;
            padding-left: 20px;
          }
          .total {
            font-size: 24px;
            font-weight: bold;
            color: #667eea;
            text-align: right;
            margin-top: 15px;
            padding-top: 15px;
            border-top: 2px dashed #ddd;
          }
          @media print {
            body {
              background: white;
              padding: 0;
            }
            .no-print {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <div class="token-card">
          <div class="header">
            <h2>🍔 Smart Canteen</h2>
            <p>Order Confirmation Token</p>
          </div>
          <div class="token-number">
            ${order?.tokenNumber}
          </div>
          <div class="details">
            <div class="detail-row">
              <strong>📅 Pickup Time:</strong> ${order?.slotTime}
            </div>
            <div class="detail-row">
              <strong>📍 Location:</strong> Main Canteen, Ground Floor
            </div>
            <div class="detail-row">
              <strong>🆔 Order ID:</strong> ${order?.id}
            </div>
            <div class="detail-row">
              <strong>📅 Date:</strong> ${new Date(order?.createdAt).toLocaleString()}
            </div>
            <div class="detail-row">
              <strong>💳 Payment:</strong> ${getPaymentLabel(order?.paymentMethod)} (${order?.paymentStatus || 'pending'})
            </div>
          </div>
          <div class="details">
            <strong>🛒 Items Ordered:</strong>
            <div class="items-list">
              ${order?.items.map(item => `<div>• ${item.name} x ${item.quantity} = ₹${item.price * item.quantity}</div>`).join('')}
            </div>
            <div class="total">
              Total: ₹${order?.total}
            </div>
          </div>
          <p style="margin-top: 20px; font-size: 12px; color: #999;">
            Please show this token at the counter to collect your order
          </p>
        </div>
      </body>
      </html>
    `
    
    const blob = new Blob([tokenHtml], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `canteen_token_${order?.tokenNumber}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    addToast('Token downloaded successfully!', 'success')
  }

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Smart Canteen Token - ${order?.tokenNumber}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 40px;
            text-align: center;
          }
          .token {
            border: 2px solid #4f46e5;
            border-radius: 20px;
            padding: 30px;
            max-width: 400px;
            margin: 0 auto;
          }
          h1 { color: #4f46e5; }
          .number { font-size: 48px; font-weight: bold; margin: 20px 0; }
          .details { text-align: left; margin-top: 20px; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="token">
          <h1>Smart Canteen</h1>
          <p>Token Number</p>
          <div class="number">${order?.tokenNumber}</div>
          <p>Pickup Time: ${order?.slotTime}</p>
          <p>Order ID: ${order?.id}</p>
            <p>Payment: ${getPaymentLabel(order?.paymentMethod)} (${order?.paymentStatus || 'pending'})</p>
          <div class="details">
            <strong>Items:</strong><br/>
            ${order?.items.map(item => `${item.name} x ${item.quantity}`).join('<br/>')}
            <br/><br/>
            <strong>Total: ₹${order?.total}</strong>
          </div>
        </div>
        <script>window.print();<\/script>
      </body>
      </html>
    `
    printWindow.document.write(printContent)
    printWindow.document.close()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-full max-w-md">
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full text-center">
          <CardBody className="py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Token Not Found</h2>
            <p className="text-gray-500 mb-6">We couldn't find your order token</p>
            <Button onClick={() => navigate('/menu')}>Go to Menu</Button>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="text-center mb-6 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
            <CheckCircle size={40} className="text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Order Placed Successfully!</h1>
          <p className="text-gray-600 mt-2">Your order has been confirmed</p>
        </div>

        <Card className="overflow-hidden animate-slide-up">
          <div className="gradient-bg p-6 text-white text-center">
            <h3 className="text-sm uppercase tracking-wider opacity-90">Your Token Number</h3>
            <p className="text-5xl font-bold mt-2">{order.tokenNumber}</p>
          </div>
          <CardBody className="p-6">
            <div className="flex justify-center mb-6">
              <QRCodeSVG value={order.qrCode || order.id} size={180} />
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-gray-600">
                <Clock size={18} />
                <span>Pickup Time: <strong className="text-gray-900">{order.slotTime}</strong></span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <MapPin size={18} />
                <span>Location: <strong className="text-gray-900">Main Canteen, Ground Floor</strong></span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Receipt size={18} />
                <span>Order ID: <strong className="text-gray-900">{order.id}</strong></span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Wallet size={18} />
                <span>Payment: <strong className="text-gray-900">{getPaymentLabel(order.paymentMethod)} ({order.paymentStatus || 'pending'})</strong></span>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4 mb-6">
              <h4 className="font-semibold text-gray-900 mb-2">Order Summary</h4>
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>{item.name} x {item.quantity}</span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}
              <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between">
                <span className="font-bold">Total Paid</span>
                <span className="font-bold text-indigo-600">₹{order.total}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={handleDownload} variant="outline" className="flex-1 flex items-center justify-center gap-2">
                <Download size={18} />
                Download
              </Button>
              <Button onClick={handlePrint} variant="outline" className="flex-1 flex items-center justify-center gap-2">
                <Printer size={18} />
                Print
              </Button>
            </div>
          </CardBody>
        </Card>
        
        <div className="mt-6 flex gap-4">
          <Button variant="outline" onClick={() => navigate('/history')} className="flex-1">
            View Order History
          </Button>
          <Button variant="primary" onClick={() => navigate('/menu')} className="flex-1">
            Order More Food
          </Button>
        </div>
      </div>
    </div>
  )
}

export default TokenConfirmation