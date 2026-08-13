// src/components/ui/Skeleton.jsx
import React from 'react'

export const Skeleton = ({ className = '' }) => {
  return <div className={`skeleton rounded-lg ${className}`} />
}

export const FoodCardSkeleton = () => (
  <div className="bg-white/80 rounded-2xl overflow-hidden shadow-lg">
    <Skeleton className="h-48 w-full" />
    <div className="p-4 space-y-3">
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <div className="flex justify-between items-center pt-2">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-10 w-28 rounded-xl" />
      </div>
    </div>
  </div>
)