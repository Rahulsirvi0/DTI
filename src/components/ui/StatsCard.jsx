// src/components/ui/StatsCard.jsx
import React from 'react'
import { Card, CardBody } from './Card'

export const StatsCard = ({ title, value, icon: Icon, trend, color = 'indigo' }) => {
  const colors = {
    indigo: 'bg-gradient-to-br from-indigo-500 to-indigo-600',
    purple: 'bg-gradient-to-br from-purple-500 to-purple-600',
    blue: 'bg-gradient-to-br from-blue-500 to-blue-600',
    green: 'bg-gradient-to-br from-green-500 to-green-600',
    orange: 'bg-gradient-to-br from-orange-500 to-orange-600'
  }

  return (
    <Card hover>
      <CardBody className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            {trend && (
              <p className={`text-sm mt-2 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% from last month
              </p>
            )}
          </div>
          <div className={`${colors[color]} p-3 rounded-2xl text-white shadow-lg`}>
            <Icon size={28} />
          </div>
        </div>
      </CardBody>
    </Card>
  )
}