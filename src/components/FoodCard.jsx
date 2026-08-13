// src/components/FoodCard.jsx
import React from 'react'
import { ShoppingCart, Star, Package } from 'lucide-react'
import { Card, CardBody } from './ui/Card'
import { Button } from './ui/Button'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { getFallbackFoodImage, resolveMenuImage } from '../utils/imageResolver'

export const FoodCard = ({ item }) => {
  const { addToCart } = useCart()
  const { addToast } = useToast()
  const itemName = item?.name || 'Item'
  const itemImage = resolveMenuImage(item?.image || item?.image_url)
  const stockValue = Number(item?.stock)
  const hasStockValue = Number.isFinite(stockValue)
  const availability = item?.isAvailable ?? item?.is_available
  const isOutOfStock = hasStockValue ? stockValue <= 0 : availability === false

  const handleAddToCart = () => {
    if (isOutOfStock) {
      addToast(`${itemName} is out of stock!`, 'error')
      return
    }
    addToCart(item)
    addToast(`${itemName} added to cart!`, 'success')
  }

  return (
    <Card hover className="overflow-hidden group">
      <div className="relative overflow-hidden h-48">
        <img 
          src={itemImage}
          alt={itemName}
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = getFallbackFoodImage()
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {item.popular && (
          <div className="absolute top-2 left-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
            <Star size={12} fill="white" />
            Popular
          </div>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-semibold px-3 py-1 bg-red-500 rounded-full">Out of Stock</span>
          </div>
        )}
      </div>
      <CardBody className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-gray-900">{itemName}</h3>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{item?.category || 'General'}</span>
        </div>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item?.description || 'Freshly prepared item'}</p>
        <div className="flex items-center justify-between mb-3">
          <span className="text-2xl font-bold text-indigo-600">₹{item.price}</span>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Package size={14} />
            <span>Stock: {hasStockValue ? stockValue : 'Available'}</span>
          </div>
        </div>
        <Button 
          size="sm" 
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="w-full flex items-center justify-center gap-2"
        >
          <ShoppingCart size={16} />
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </Button>
      </CardBody>
    </Card>
  )
}