// // src/pages/Slots.jsx
// import React, { useState, useEffect } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { Clock, ArrowLeft, ArrowRight } from 'lucide-react'
// import { mockSlots, updateSlotBooking } from '../data/mockSlots'
// import { useCart } from '../context/CartContext'
// import { useAuth } from '../context/AuthContext'
// import { useToast } from '../context/ToastContext'
// import { SlotCard } from '../components/SlotCard'
// import { Card, CardBody } from '../components/ui/Card'
// import { Button } from '../components/ui/Button'
// import { Skeleton } from '../components/ui/Skeleton'

// const Slots = () => {
//   const [slots, setSlots] = useState([])
//   const [selectedSlot, setSelectedSlot] = useState(null)
//   const [loading, setLoading] = useState(true)
//   const [isBooking, setIsBooking] = useState(false)
//   const { cart, totalPrice, clearCart } = useCart()
//   const { user } = useAuth()
//   const { addToast } = useToast()
//   const navigate = useNavigate()

//   useEffect(() => {
//     console.log('Slots page loaded')
//     console.log('Cart items:', cart)
    
//     if (cart.length === 0) {
//       console.log('Cart is empty, redirecting to menu')
//       addToast('Please add items to your cart first', 'warning')
//       navigate('/menu')
//       return
//     }
    
//     setTimeout(() => {
//       console.log('Loading slots:', mockSlots)
//       setSlots([...mockSlots])
//       setLoading(false)
//     }, 800)
//   }, [cart, navigate, addToast])

//   const handleBackToCart = () => {
//     console.log('Going back to cart')
//     navigate('/cart')
//   }

//   const handleBooking = () => {
//     console.log('handleBooking called')
//     console.log('Selected slot:', selectedSlot)
    
//     if (!selectedSlot) {
//       console.log('No slot selected')
//       addToast('Please select a time slot', 'warning')
//       return
//     }

//     console.log('Starting booking process...')
//     setIsBooking(true)
    
//     // Simulate API call
//     setTimeout(() => {
//       try {
//         console.log('Updating slot booking...')
//         const success = updateSlotBooking(selectedSlot.id)
//         console.log('Slot update success:', success)
        
//         if (success) {
//           // Calculate totals
//           const subtotal = totalPrice
//           const gst = subtotal * 0.05
//           const grandTotal = Math.round(subtotal + gst)
          
//           console.log('Order totals:', { subtotal, gst, grandTotal })
          
//           // Generate unique order ID and token
//           const orderId = `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`
//           const tokenNumber = `T${Math.floor(Math.random() * 9000 + 1000)}`
          
//           console.log('Generated order ID:', orderId)
//           console.log('Generated token:', tokenNumber)
          
//           // Create order object
//           const newOrder = {
//             id: orderId,
//             userId: user?.id,
//             userName: user?.name,
//             items: cart.map(item => ({
//               id: item.id,
//               name: item.name,
//               quantity: item.quantity,
//               price: item.price
//             })),
//             total: grandTotal,
//             status: 'pending',
//             slotTime: selectedSlot.time,
//             slotId: selectedSlot.id,
//             tokenNumber: tokenNumber,
//             createdAt: new Date().toISOString(),
//             qrCode: `${orderId}-${tokenNumber}-${Date.now()}`
//           }
          
//           console.log('New order object:', newOrder)
          
//           // Save to localStorage
//           const existingOrders = JSON.parse(localStorage.getItem('orders') || '[]')
//           console.log('Existing orders:', existingOrders)
          
//           localStorage.setItem('orders', JSON.stringify([...existingOrders, newOrder]))
//           console.log('Order saved to localStorage')
          
//           // Clear cart
//           clearCart()
//           console.log('Cart cleared')
          
//           // Show success message
//           addToast('Order placed successfully!', 'success')
          
//           // Navigate to token confirmation page
//           console.log('Navigating to token page:', `/token/${orderId}`)
//           navigate(`/token/${orderId}`)
//         } else {
//           console.log('Slot booking failed - slot is full')
//           addToast('Slot is now full. Please select another slot.', 'error')
//           setSlots([...mockSlots])
//           setSelectedSlot(null)
//         }
//       } catch (error) {
//         console.error('Error during booking:', error)
//         addToast('An error occurred. Please try again.', 'error')
//       } finally {
//         setIsBooking(false)
//       }
//     }, 1500)
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//           <div className="space-y-6">
//             <Skeleton className="h-8 w-64" />
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//               {[...Array(6)].map((_, i) => (
//                 <Skeleton key={i} className="h-48 rounded-2xl" />
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         <div className="space-y-6 animate-fade-in">
//           <div className="flex justify-between items-center flex-wrap gap-4">
//             <div>
//               <h1 className="text-3xl font-bold text-gray-900">Select Pickup Time</h1>
//               <p className="text-gray-600 mt-1">Choose a convenient time slot for your order</p>
//             </div>
//             <Button variant="outline" onClick={handleBackToCart} className="flex items-center gap-2">
//               <ArrowLeft size={18} />
//               Back to Cart
//             </Button>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {slots.map(slot => (
//               <SlotCard
//                 key={slot.id}
//                 slot={slot}
//                 onSelect={(selected) => {
//                   console.log('Slot selected:', selected)
//                   setSelectedSlot(selected)
//                 }}
//                 isSelected={selectedSlot?.id === slot.id}
//               />
//             ))}
//           </div>

//           {selectedSlot && (
//             <Card className="sticky bottom-4 animate-slide-up">
//               <CardBody className="flex flex-col md:flex-row justify-between items-center gap-4">
//                 <div className="flex items-center gap-4">
//                   <div className="gradient-bg p-3 rounded-xl">
//                     <Clock className="text-white" size={24} />
//                   </div>
//                   <div>
//                     <p className="text-sm text-gray-500">Selected Slot</p>
//                     <p className="font-semibold text-lg">{selectedSlot.time}</p>
//                     <p className="text-sm text-gray-500">
//                       {selectedSlot.capacity - selectedSlot.booked} seats remaining
//                     </p>
//                   </div>
//                 </div>
//                 <Button 
//                   onClick={handleBooking} 
//                   isLoading={isBooking}
//                   size="lg"
//                   className="min-w-[200px] flex items-center gap-2"
//                 >
//                   {isBooking ? 'Placing Order...' : 'Confirm & Place Order'}
//                   {!isBooking && <ArrowRight size={18} />}
//                 </Button>
//               </CardBody>
//             </Card>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

// export default Slots