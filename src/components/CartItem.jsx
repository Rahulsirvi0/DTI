// src/components/CartItem.jsx
import React from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { Button } from './ui/Button'
import { getFallbackFoodImage, resolveMenuImage } from '../utils/imageResolver'

export const CartItem = ({ item, onUpdateQuantity, onRemove, onOutOfStock }) => {
  const maxStock = Number.isFinite(item.stock) ? item.stock : Infinity
  const reachedStockLimit = item.quantity >= maxStock
  const itemImage = resolveMenuImage(item.image || item.image_url)

  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
      <img
        src={itemImage}
        alt={item.name}
        onError={(e) => {
          e.currentTarget.onerror = null
          e.currentTarget.src = getFallbackFoodImage()
        }}
        className="w-20 h-20 object-cover rounded-lg"
      />
      <div className="flex-1">
        <h4 className="font-semibold text-gray-900">{item.name}</h4>
        <p className="text-indigo-600 font-bold">₹{item.price}</p>
        {Number.isFinite(item.stock) && (
          <p className="text-xs text-gray-500 mt-1">Available: {item.stock}</p>
        )}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-2 py-1">
          <button
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
          >
            <Minus size={16} />
          </button>
          <span className="w-8 text-center font-semibold">{item.quantity}</span>
          <button
            onClick={() => {
              if (reachedStockLimit) {
                onOutOfStock?.(item)
                return
              }

              onUpdateQuantity(item.id, item.quantity + 1)
            }}
            className="p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={reachedStockLimit}
          >
            <Plus size={16} />
          </button>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRemove(item.id)}
          className="text-red-500 hover:text-red-700"
        >
          <Trash2 size={18} />
        </Button>
      </div>
      <div className="text-right min-w-[80px]">
        <p className="font-bold text-gray-900">₹{item.price * item.quantity}</p>
      </div>
    </div>
  )
}