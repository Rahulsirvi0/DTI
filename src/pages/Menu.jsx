// src/pages/Menu.jsx
import React, { useState, useEffect } from 'react'
import { Search, Filter } from 'lucide-react'
import { useMenu } from '../context/MenuContext'
import { FoodCard } from '../components/FoodCard'
import { FoodCardSkeleton } from '../components/ui/Skeleton'
import { Card, CardBody } from '../components/ui/Card'
import { CATEGORY_OPTIONS, normalizeCategory } from '../utils/categoryUtils'

const categories = ['All', ...CATEGORY_OPTIONS]

const Menu = () => {
  const { menuItems, loading, refreshMenu } = useMenu()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [filteredItems, setFilteredItems] = useState([])

  useEffect(() => {
    refreshMenu()
  }, [])

  useEffect(() => {
    let filtered = menuItems

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(item => normalizeCategory(item.category) === selectedCategory)
    }

    if (searchTerm) {
      const query = searchTerm.toLowerCase().trim()

      filtered = filtered.filter(item => 
        String(item.name || '').toLowerCase().includes(query) ||
        String(item.description || '').toLowerCase().includes(query)
      )
    }

    setFilteredItems(filtered)
  }, [searchTerm, selectedCategory, menuItems])

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900"> Our Menu</h1>
        <p className="text-gray-600 mt-1">Choose from our delicious selection of meals</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search for food..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <FoodCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <Card>
          <CardBody className="text-center py-12">
            <p className="text-gray-500 text-lg">No items found matching your criteria</p>
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map(item => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Menu