// src/App.jsx (Make sure there's no reference to StudentDashboard)
import React, { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import { useAuth } from './context/AuthContext'
import { Skeleton } from './components/ui/Skeleton'


// Lazy load pages
const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const Menu = lazy(() => import('./pages/Menu'))
const Cart = lazy(() => import('./pages/Cart'))
const Slots = lazy(() => import('./pages/Slots'))
const TokenConfirmation = lazy(() => import('./pages/TokenConfirmation'))
const OrderHistory = lazy(() => import('./pages/OrderHistory'))

// Admin pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const ManageMenu = lazy(() => import('./pages/admin/ManageMenu'))
const ManageOrders = lazy(() => import('./pages/admin/ManageOrders'))
const ManageSlots = lazy(() => import('./pages/admin/ManageSlots'))
const Reports = lazy(() => import('./pages/admin/Reports'))

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="space-y-4 w-full max-w-md px-4">
        <Skeleton className="h-12 w-32 mx-auto" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-3/4 mx-auto" />
      </div>
    </div>
  )
}

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingFallback />
  }

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={!user ? <Login /> : <Navigate to={user.role === 'admin' ? '/admin' : '/menu'} />} />
        <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/menu" />} />
        
        {/* Student Routes - No Sidebar, Just Navbar */}
        <Route path="/menu" element={user && user.role !== 'admin' ? <div><Navbar /><Menu /></div> : <Navigate to="/login" />} />
        <Route path="/cart" element={user && user.role !== 'admin' ? <div><Navbar /><Cart /></div> : <Navigate to="/login" />} />
        {/* <Route path="/slots" element={user && user.role !== 'admin' ? <div><Navbar /><Slots /></div> : <Navigate to="/login" />} /> */}
        <Route path="/token/:id" element={user && user.role !== 'admin' ? <div><Navbar /><TokenConfirmation /></div> : <Navigate to="/login" />} />
        <Route path="/history" element={user && user.role !== 'admin' ? <div><Navbar /><OrderHistory /></div> : <Navigate to="/login" />} />

        {/* Admin Routes */}
        <Route path="/admin" element={user?.role === 'admin' ? <div><Navbar /><AdminDashboard /></div> : <Navigate to="/login" />} />
        <Route path="/admin/menu" element={user?.role === 'admin' ? <div><Navbar /><ManageMenu /></div> : <Navigate to="/login" />} />
        <Route path="/admin/orders" element={user?.role === 'admin' ? <div><Navbar /><ManageOrders /></div> : <Navigate to="/login" />} />
        <Route path="/admin/slots" element={user?.role === 'admin' ? <div><Navbar /><ManageSlots /></div> : <Navigate to="/login" />} />
        <Route path="/admin/reports" element={user?.role === 'admin' ? <div><Navbar /><Reports /></div> : <Navigate to="/login" />} />
      </Routes>
    </Suspense>
  )
}

export default App