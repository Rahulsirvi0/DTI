// // src/data/mockSlots.js
// export const mockSlots = [
//   {
//     id: 'slot1',
//     time: '11:30 AM - 12:00 PM',
//     capacity: 50,
//     booked: 32,
//     isActive: true
//   },
//   {
//     id: 'slot2',
//     time: '12:00 PM - 12:30 PM',
//     capacity: 50,
//     booked: 48,
//     isActive: true
//   },
//   {
//     id: 'slot3',
//     time: '12:30 PM - 1:00 PM',
//     capacity: 50,
//     booked: 50,
//     isActive: true
//   },
//   {
//     id: 'slot4',
//     time: '1:00 PM - 1:30 PM',
//     capacity: 50,
//     booked: 25,
//     isActive: true
//   },
//   {
//     id: 'slot5',
//     time: '1:30 PM - 2:00 PM',
//     capacity: 50,
//     booked: 18,
//     isActive: true
//   },
//   {
//     id: 'slot6',
//     time: '2:00 PM - 2:30 PM',
//     capacity: 50,
//     booked: 8,
//     isActive: true
//   }
// ]

// export const updateSlotBooking = (slotId) => {
//   const slot = mockSlots.find(s => s.id === slotId)
//   if (slot && slot.booked < slot.capacity) {
//     slot.booked++
//     return true
//   }
//   return false
// }