// src/components/ui/Card.jsx
import React from 'react'

export const Card = ({ children, className = '', hover = false }) => {
  return (
    <div className={`bg-white/90 backdrop-blur-sm rounded-2xl shadow-[0_12px_35px_rgba(120,53,15,0.08)] border border-orange-100 ${hover ? 'transition-all duration-300 hover:shadow-[0_18px_45px_rgba(194,65,12,0.16)] hover:-translate-y-0.5' : ''} ${className}`}>
      {children}
    </div>
  )
}

export const CardHeader = ({ children, className = '' }) => (
  <div className={`p-6 border-b border-orange-100 ${className}`}>{children}</div>
)

export const CardBody = ({ children, className = '' }) => (
  <div className={`p-6 ${className}`}>{children}</div>
)

export const CardFooter = ({ children, className = '' }) => (
  <div className={`p-6 border-t border-orange-100 ${className}`}>{children}</div>
)