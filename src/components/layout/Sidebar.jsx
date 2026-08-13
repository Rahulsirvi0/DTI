// src/components/layout/Sidebar.jsx
import React from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Utensils, ShoppingCart, History, Calendar, BarChart3, Settings } from 'lucide-react'

const studentNavItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/menu', icon: Utensils, label: 'Menu' },
  { path: '/cart', icon: ShoppingCart, label: 'Cart' },
  { path: '/slots', icon: Calendar, label: 'Book Slot' },
  { path: '/history', icon: History, label: 'Order History' }
]

const adminNavItems = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/admin/menu', icon: Utensils, label: 'Manage Menu' },
  { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
  { path: '/admin/slots', icon: Calendar, label: 'Slots' },
  { path: '/admin/reports', icon: BarChart3, label: 'Reports' },
  { path: '/admin/settings', icon: Settings, label: 'Settings' }
]

export const Sidebar = ({ userRole }) => {
  const navItems = userRole === 'admin' ? adminNavItems : studentNavItems

  return (
    <aside className="w-64 bg-white/80 backdrop-blur-sm border-r border-gray-200 h-[calc(100vh-64px)] sticky top-16 overflow-y-auto">
      <nav className="p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'gradient-bg text-white shadow-lg'
                  : 'text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'
              }`
            }
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}