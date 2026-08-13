// src/components/layout/Navbar.jsx
import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, LogOut, History, Menu as MenuIcon, X } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'

export const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { totalItems } = useCart()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const userInitial = (user?.name?.trim()?.charAt(0) || user?.email?.trim()?.charAt(0) || 'U').toUpperCase()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Don't show order history on admin pages
  const showOrderHistory = user?.role === 'student' && location.pathname !== '/history'

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-lg border-b border-orange-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to={user?.role === 'admin' ? '/admin' : '/menu'} className="flex items-center space-x-2">
            <div className="gradient-bg w-8 h-8 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">C</span>
            </div>
            <span className="font-display font-black text-xl bg-gradient-to-r from-orange-600 via-amber-600 to-red-600 bg-clip-text text-transparent">
              Smart Canteen
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            {user && user.role === 'student' && (
              <>
                <Link to="/menu" className="text-stone-600 hover:text-orange-600 transition-colors flex items-center gap-2 font-medium">
                  <MenuIcon size={18} />
                  Menu
                </Link>
                {showOrderHistory && (
                  <Link to="/history" className="text-stone-600 hover:text-orange-600 transition-colors flex items-center gap-2 font-medium">
                    <History size={18} />
                    Orders
                  </Link>
                )}
              </>
            )}
            {user && user.role === 'admin' && (
              <>
                <Link to="/admin" className="text-stone-600 hover:text-orange-600 transition-colors font-medium">Dashboard</Link>
                <Link to="/admin/menu" className="text-stone-600 hover:text-orange-600 transition-colors font-medium">Menu</Link>
                <Link to="/admin/orders" className="text-stone-600 hover:text-orange-600 transition-colors font-medium">Orders</Link>
              </>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {user && user.role === 'student' && (
              <Link to="/cart" className="relative">
                <ShoppingCart className="text-stone-600 hover:text-orange-600 transition-colors" size={24} />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white font-semibold">
                  {userInitial}
                </div>
                <button onClick={handleLogout} className="text-stone-600 hover:text-red-600 transition-colors">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <Link to="/login" className="gradient-bg text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all font-semibold">
                Login
              </Link>
            )}
            <button className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X size={24} /> : <MenuIcon size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-orange-100 animate-slide-up">
          <div className="px-4 py-3 space-y-2">
            {user && user.role === 'student' && (
              <>
                <Link to="/menu" className="block py-2 text-stone-600 hover:text-orange-600" onClick={() => setIsMobileMenuOpen(false)}>
                  Menu
                </Link>
                <Link to="/history" className="block py-2 text-stone-600 hover:text-orange-600" onClick={() => setIsMobileMenuOpen(false)}>
                  Order History
                </Link>
              </>
            )}
            {user && user.role === 'admin' && (
              <>
                <Link to="/admin" className="block py-2 text-stone-600 hover:text-orange-600">Dashboard</Link>
                <Link to="/admin/menu" className="block py-2 text-stone-600 hover:text-orange-600">Manage Menu</Link>
                <Link to="/admin/orders" className="block py-2 text-stone-600 hover:text-orange-600">Orders</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar