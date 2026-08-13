// // src/data/mockUsers.js
// export const mockUsers = [
//   {
//     id: 'admin1',
//     email: 'admin@smartcanteen.com',
//     password: 'admin123',
//     name: 'Admin User',
//     role: 'admin'
//   },
//   {
//     id: 'user1',
//     email: 'student@university.edu',
//     password: 'student123',
//     name: 'John Doe',
//     role: 'student',
//     studentId: 'CS2024001',
//     department: 'Computer Science'
//   }
// ]

// export const authenticateUser = (email, password) => {
//   const user = mockUsers.find(u => u.email === email && u.password === password)
//   if (user) {
//     const { password, ...userWithoutPassword } = user
//     return userWithoutPassword
//   }
//   return null
// }