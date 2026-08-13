// src/components/ui/Button.jsx
import React from 'react'

export const Button = ({ children, variant = 'primary', size = 'md', className = '', isLoading = false, ...props }) => {
  const variants = {
    primary: 'bg-gradient-to-r from-orange-500 via-amber-500 to-red-500 text-white shadow-md hover:shadow-xl hover:from-orange-600 hover:via-amber-600 hover:to-red-600',
    secondary: 'bg-white text-stone-700 border border-orange-200 hover:bg-orange-50',
    outline: 'border-2 border-orange-500 text-orange-600 hover:bg-orange-50',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'text-stone-600 hover:bg-orange-50'
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-base',
    lg: 'px-6 py-3.5 text-lg'
  }

  return (
    <button
      className={`${variants[variant]} ${sizes[size]} rounded-xl font-semibold tracking-wide transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      ) : children}
    </button>
  )
}