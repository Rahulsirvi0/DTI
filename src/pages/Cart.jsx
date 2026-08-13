// src/pages/Cart.jsx
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Trash2, ArrowRight, ArrowLeft, Wallet, Landmark, CreditCard } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { CartItem } from '../components/CartItem'
import { Card, CardBody, CardHeader, CardFooter } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { normalizeOrderSequenceData, readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage'
import { getMenuItems, reduceStock } from '../services/menuService'

const RAZORPAY_CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js'
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || ''

const getFoodInitial = (items) => {
  const firstName = String(items?.[0]?.name || '').trim()
  const alpha = firstName.match(/[A-Za-z]/)
  return (alpha?.[0] || 'X').toUpperCase()
}

const paymentOptions = [
  { value: 'upi', label: 'UPI', icon: Wallet },
  { value: 'card', label: 'Debit or Credit Card', icon: CreditCard },
  { value: 'cash', label: 'Cash on Pickup', icon: Landmark }
]

const Cart = () => {
  const { cart, totalItems, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart()
  const { user } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [upiId, setUpiId] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [cvv, setCvv] = useState('')

  const loadRazorpayScript = () => {
    if (window.Razorpay) {
      return Promise.resolve(true)
    }

    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = RAZORPAY_CHECKOUT_SRC
      script.async = true
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const processPayment = (method, amount) => {
    if (!method || amount <= 0) {
      return { success: false }
    }

    return {
      success: true,
      transactionId: `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`
    }
  }

  const processRazorpayUPIPayment = async (amount) => {
    if (!RAZORPAY_KEY_ID) {
      throw new Error('Razorpay key is missing. Set VITE_RAZORPAY_KEY_ID in .env')
    }

    const isLoaded = await loadRazorpayScript()

    if (!isLoaded || !window.Razorpay) {
      throw new Error('Unable to load Razorpay checkout. Please check your internet connection.')
    }

    return new Promise((resolve, reject) => {
      const razorpay = new window.Razorpay({
        key: RAZORPAY_KEY_ID,
        amount: Math.round(amount * 100),
        currency: 'INR',
        name: 'Smart Canteen',
        description: 'Food Order Payment',
        method: {
          upi: true,
          card: true,
          netbanking: true,
          wallet: true,
          emi: false,
          paylater: false,
        },
        config: {
          display: {
            sequence: ['block.upi', 'block.cards', 'block.netbanking', 'block.wallet'],
            preferences: {
              show_default_blocks: true,
            },
            blocks: {
              upi: {
                name: 'Pay by UPI',
                instruments: [{ method: 'upi' }],
              },
              cards: {
                name: 'Cards',
                instruments: [{ method: 'card' }],
              },
              netbanking: {
                name: 'Netbanking',
                instruments: [{ method: 'netbanking' }],
              },
              wallet: {
                name: 'Wallet',
                instruments: [{ method: 'wallet' }],
              },
            },
          },
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: ''
        },
        notes: {
          source: 'smart-canteen-web'
        },
        theme: {
          color: '#4f46e5'
        },
        handler: (response) => {
          resolve({
            success: true,
            transactionId: response?.razorpay_payment_id || `RZP${Date.now()}`,
            gateway: 'razorpay',
          })
        },
        modal: {
          ondismiss: () => reject(new Error('PAYMENT_CANCELLED'))
        }
      })

      razorpay.on('payment.failed', (errorResponse) => {
        const reason = errorResponse?.error?.description || 'Payment failed. Please try again.'
        reject(new Error(reason))
      })

      razorpay.open()
    })
  }

  const validateCartStock = async () => {
    const menuItems = await getMenuItems()
    const stockMap = new Map(menuItems.map((menuItem) => [menuItem.id, menuItem]))

    const outOfStockItems = cart
      .map((cartItem) => {
        const menuItem = stockMap.get(cartItem.id)
        const availableStock = Number(menuItem?.stock)
        const hasStockValue = Number.isFinite(availableStock)
        const isAvailable = menuItem?.isAvailable ?? menuItem?.is_available

        if (!menuItem) {
          return `${cartItem.name} (out of stock)`
        }

        if (isAvailable === false) {
          return `${cartItem.name} (out of stock)`
        }

        if (hasStockValue && availableStock <= 0) {
          return `${cartItem.name} (out of stock)`
        }

        if (hasStockValue && cartItem.quantity > availableStock) {
          return `${cartItem.name} (only ${availableStock} left)`
        }

        return null
      })
      .filter(Boolean)

    if (outOfStockItems.length > 0) {
      addToast(`Out of stock: ${outOfStockItems.join(', ')}`, 'error')
      return false
    }

    return true
  }

  const createOrderAndNavigate = async (paymentResult) => {
    const isStockValid = await validateCartStock()
    if (!isStockValid) {
      return false
    }

    const subtotal = totalPrice
    const gst = subtotal * 0.05
    const grandTotal = Math.round(subtotal + gst)

    const timeSlots = [
      '11:30 AM - 12:00 PM',
      '12:00 PM - 12:30 PM',
      '12:30 PM - 1:00 PM',
      '1:00 PM - 1:30 PM',
      '1:30 PM - 2:00 PM',
      '2:00 PM - 2:30 PM'
    ]
    const randomSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)]

    const storedOrders = readStorage(STORAGE_KEYS.orders, [])
    const { normalizedOrders, changed } = normalizeOrderSequenceData(storedOrders)

    if (changed) {
      writeStorage(STORAGE_KEYS.orders, normalizedOrders)
    }

    const nextSequence = normalizedOrders.length + 1

    const orderId = `ORD-${nextSequence}`
    const tokenNumber = `${nextSequence}${getFoodInitial(cart)}`

    const newOrder = {
      id: orderId,
      userId: user?.id,
      userName: user?.name,
      items: cart.map(item => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      total: grandTotal,
      paymentMethod,
      paymentStatus: paymentMethod === 'cash' ? 'pending' : 'paid',
      transactionId: paymentResult?.transactionId || null,
      status: 'pending',
      slotTime: randomSlot,
      tokenNumber,
      createdAt: new Date().toISOString(),
      qrCode: `${orderId}-${tokenNumber}-${Date.now()}`
    }

    writeStorage(STORAGE_KEYS.orders, [...normalizedOrders, newOrder])

    await Promise.all(
      cart.map((item) => reduceStock(item.id, item.quantity))
    )

    clearCart()
    addToast('Order placed successfully!', 'success')
    navigate(`/token/${orderId}`)

    return true
  }

  const validatePaymentDetails = () => {
    if (paymentMethod === 'upi') {
      const upiPattern = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/
      if (!upiPattern.test(upiId.trim())) {
        addToast('Please enter a valid UPI ID', 'error')
        return false
      }
    }

    if (paymentMethod === 'card') {
      const sanitizedCard = cardNumber.replace(/\s/g, '')
      const expiryPattern = /^(0[1-9]|1[0-2])\/[0-9]{2}$/
      const cvvPattern = /^[0-9]{3}$/

      if (sanitizedCard.length < 12 || sanitizedCard.length > 19 || !/^[0-9]+$/.test(sanitizedCard)) {
        addToast('Please enter a valid debit card number', 'error')
        return false
      }

      if (!cardName.trim()) {
        addToast('Please enter card holder name', 'error')
        return false
      }

      if (!expiryPattern.test(expiryDate.trim())) {
        addToast('Please enter expiry in MM/YY format', 'error')
        return false
      }

      if (!cvvPattern.test(cvv.trim())) {
        addToast('Please enter a valid CVV', 'error')
        return false
      }
    }

    return true
  }

  const handleConfirmPayment = async () => {
    if (!validatePaymentDetails()) {
      return
    }

    const subtotal = totalPrice
    const gst = subtotal * 0.05
    const grandTotal = Math.round(subtotal + gst)

    setIsProcessingPayment(true)

    try {
      let paymentResult

      if (paymentMethod === 'upi') {
        paymentResult = await processRazorpayUPIPayment(grandTotal)
      } else {
        paymentResult = processPayment(paymentMethod, grandTotal)

        if (!paymentResult.success) {
          throw new Error('Payment failed. Please try again.')
        }
      }

      const created = await createOrderAndNavigate(paymentResult)

      if (created) {
        setIsPaymentModalOpen(false)
      }
    } catch (error) {
      if (error?.message !== 'PAYMENT_CANCELLED') {
        addToast(error?.message || 'Payment failed. Please try again.', 'error')
      }
    } finally {
      setIsProcessingPayment(false)
    }
  }

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      addToast('Your cart is empty', 'warning')
      return
    }

    const isStockValid = await validateCartStock()
    if (!isStockValid) {
      return
    }

    if (paymentMethod === 'cash') {
      await createOrderAndNavigate({ success: true, transactionId: null })
      return
    }

    setIsPaymentModalOpen(true)
  }

  const handleBackToMenu = () => {
    navigate('/menu')
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <Card className="max-w-md w-full text-center">
              <CardBody className="py-12">
                <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
                <p className="text-gray-500 mb-6">Looks like you haven't added any items yet</p>
                <Link to="/menu">
                  <Button variant="primary">Browse Menu</Button>
                </Link>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  const subtotal = totalPrice
  const gst = subtotal * 0.05
  const grandTotal = subtotal + gst

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6 animate-fade-in">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Your Cart</h1>
              <p className="text-gray-600 mt-1">{totalItems} items selected</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleBackToMenu} className="flex items-center gap-2">
                <ArrowLeft size={18} />
                Add More Items
              </Button>
              <Button variant="ghost" onClick={clearCart} className="text-red-500 hover:text-red-700">
                <Trash2 size={18} className="mr-2" />
                Clear Cart
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {cart.map(item => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                  onOutOfStock={(cartItem) => addToast(`${cartItem.name} is out of stock`, 'error')}
                />
              ))}
            </div>

            <div>
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-semibold">Order Summary</h3>
                </CardHeader>
                <CardBody className="space-y-3">
                  <div className="space-y-2 pb-2">
                    <p className="text-sm font-semibold text-gray-900">Payment Method</p>
                    {paymentOptions.map((option) => {
                      const Icon = option.icon
                      const isSelected = paymentMethod === option.value

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setPaymentMethod(option.value)}
                          className={`w-full rounded-xl border px-3 py-2 flex items-center justify-between transition-all ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                              : 'border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          <span className="flex items-center gap-2 text-sm font-medium">
                            <Icon size={16} />
                            {option.label}
                          </span>
                          <span className={`h-2.5 w-2.5 rounded-full ${isSelected ? 'bg-indigo-600' : 'bg-gray-300'}`} />
                        </button>
                      )
                    })}
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">GST (5%)</span>
                    <span className="font-semibold">₹{Math.round(gst)}</span>
                  </div>
                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between">
                      <span className="text-lg font-bold">Total</span>
                      <span className="text-2xl font-bold text-indigo-600">₹{Math.round(grandTotal)}</span>
                    </div>
                  </div>
                </CardBody>
                <CardFooter>
                  <Button onClick={handlePlaceOrder} className="w-full flex items-center justify-center gap-2">
                    Place Order & Get Token <ArrowRight size={18} />
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => !isProcessingPayment && setIsPaymentModalOpen(false)}
        title={paymentMethod === 'upi' ? 'Pay with UPI' : 'Pay with Debit Card'}
        size="md"
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4 flex justify-between items-center">
            <span className="text-sm text-indigo-700 font-medium">Amount to Pay</span>
            <span className="text-xl font-bold text-indigo-700">₹{Math.round(grandTotal)}</span>
          </div>

          {paymentMethod === 'upi' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="example@upi"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          {paymentMethod === 'card' && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Debit Card Number</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Card Holder Name</label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Name on card"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Expiry</label>
                  <input
                    type="text"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    placeholder="MM/YY"
                    maxLength={5}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                  <input
                    type="password"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    placeholder="123"
                    maxLength={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setIsPaymentModalOpen(false)}
              disabled={isProcessingPayment}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleConfirmPayment}
              isLoading={isProcessingPayment}
            >
              Pay Now
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Cart