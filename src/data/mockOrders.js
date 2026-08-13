// // src/data/mockOrders.js
// export const mockOrders = [
//   {
//     id: 'ORD001',
//     userId: 'user1',
//     items: [
//       { id: '1', name: 'Margherita Pizza', quantity: 1, price: 299 }
//     ],
//     total: 299,
//     status: 'completed',
//     slotTime: '12:30 PM - 1:00 PM',
//     tokenNumber: 'T001',
//     createdAt: '2024-01-15T10:30:00Z',
//     qrCode: 'QR001'
//   },
//   {
//     id: 'ORD002',
//     userId: 'user1',
//     items: [
//       { id: '2', name: 'Chicken Burger', quantity: 2, price: 199 },
//       { id: '5', name: 'French Fries', quantity: 1, price: 99 }
//     ],
//     total: 497,
//     status: 'pending',
//     slotTime: '1:00 PM - 1:30 PM',
//     tokenNumber: 'T002',
//     createdAt: '2024-01-16T11:00:00Z',
//     qrCode: 'QR002'
//   },
//   {
//     id: 'ORD003',
//     userId: 'user1',
//     items: [
//       { id: '6', name: 'Cold Coffee', quantity: 1, price: 129 }
//     ],
//     total: 129,
//     status: 'preparing',
//     slotTime: '1:30 PM - 2:00 PM',
//     tokenNumber: 'T003',
//     createdAt: '2024-01-16T11:30:00Z',
//     qrCode: 'QR003'
//   }
// ]

// export const getAllOrders = () => [...mockOrders]

// export const updateOrderStatus = (orderId, newStatus) => {
//   const order = mockOrders.find(o => o.id === orderId)
//   if (order) order.status = newStatus
//   return order
// }