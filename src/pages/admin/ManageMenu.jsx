// src/pages/admin/ManageMenu.jsx
import React, { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Search, Package } from 'lucide-react'
import { useMenu } from '../../context/MenuContext'
import { addMenuItem, updateMenuItem, deleteMenuItem } from '../../services/menuService'
import { Button } from '../../components/ui/Button'
import { Card, CardBody } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { CATEGORY_OPTIONS, normalizeCategory } from '../../utils/categoryUtils'
import { getFallbackFoodImage, resolveMenuImage } from '../../utils/imageResolver'

const ManageMenu = () => {
  const { menuItems, refreshMenu } = useMenu()
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Breakfast',
    image: '',
    stock: '',
    isAvailable: true,
  })
  const { addToast } = useToast()

  useEffect(() => {
    refreshMenu()
  }, [])

  const filteredItems = menuItems.filter(item =>
    String(item.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    normalizeCategory(item.category).toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSubmit = async () => {
    if (!formData.name || !formData.price) {
      addToast('Please fill all required fields', 'error')
      return
    }

    const itemData = {
      ...formData,
      price: parseFloat(formData.price),
      stock: formData.stock === '' ? undefined : parseInt(formData.stock, 10) || 0,
      isAvailable: formData.stock === '' ? Boolean(formData.isAvailable) : (parseInt(formData.stock, 10) > 0),
      image: formData.image || 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300&h=200&fit=crop'
    }

    try {
      if (editingItem) {
        await updateMenuItem(editingItem.id, itemData)
        addToast('Item updated successfully', 'success')
      } else {
        await addMenuItem(itemData)
        addToast('Item added successfully', 'success')
      }

      await refreshMenu()
      setIsModalOpen(false)
      setEditingItem(null)
      setFormData({ name: '', description: '', price: '', category: 'Breakfast', image: '', stock: '', isAvailable: true })
    } catch (error) {
      console.error('Failed to save menu item:', error)
      addToast('Unable to save menu item', 'error')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteMenuItem(id)
        await refreshMenu()
        addToast('Item deleted', 'success')
      } catch (error) {
        console.error('Failed to delete menu item:', error)
        addToast('Unable to delete item', 'error')
      }
    }
  }

  const handleEdit = (item) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price,
      category: normalizeCategory(item.category),
      image: item.image || item.image_url || '',
      stock: Number.isFinite(item.stock) ? item.stock : '',
      isAvailable: Boolean(item.isAvailable ?? item.is_available ?? true),
    })
    setIsModalOpen(true)
  }

  const handleStockUpdate = async (id, newStock) => {
    const parsedStock = parseInt(newStock, 10)

    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      addToast('Stock must be a non-negative number', 'error')
      return
    }

    try {
      await updateMenuItem(id, { stock: parsedStock, isAvailable: parsedStock > 0 })
      await refreshMenu()
      addToast('Stock updated successfully', 'success')
    } catch (error) {
      console.error('Failed to update stock:', error)
      addToast('Unable to update stock', 'error')
    }
  }

  const handleAvailabilityToggle = async (item) => {
    const nextValue = !(item.isAvailable ?? item.is_available ?? true)

    try {
      await updateMenuItem(item.id, { isAvailable: nextValue })
      await refreshMenu()
      addToast(`Item marked as ${nextValue ? 'available' : 'out of stock'}`, 'success')
    } catch (error) {
      console.error('Failed to update availability:', error)
      addToast('Unable to update availability', 'error')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-gray-600 mt-1">Add, edit, or remove menu items</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <Plus size={18} />
          Add New Item
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Search menu items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveMenuImage(item.image || item.image_url)}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = getFallbackFoodImage()
                        }}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-500 line-clamp-1">{item.description}</p>
                      </div>
                    </div>
                   </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{normalizeCategory(item.category)}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">₹{item.price}</td>
                  <td className="px-6 py-4">
                    {Number.isFinite(item.stock) ? (
                      <div className="flex items-center gap-2">
                        <Package size={16} className="text-gray-400" />
                        <input
                          type="number"
                          defaultValue={item.stock}
                          onBlur={(e) => handleStockUpdate(item.id, e.target.value)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          min="0"
                        />
                      </div>
                    ) : (
                      <span className="text-xs text-gray-500">Stock not tracked</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${(item.isAvailable ?? item.is_available) ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {(item.isAvailable ?? item.is_available) ? 'Available' : 'Out of Stock'}
                    </span>
                    <div className="mt-2">
                      <button
                        onClick={() => handleAvailabilityToggle(item)}
                        className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                      >
                        Toggle Availability
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(item)} className="p-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingItem ? 'Edit Item' : 'Add New Item'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Initial Stock</label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                min="0"
                placeholder="Optional (leave empty if not tracked)"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
            <select
              value={formData.isAvailable ? 'yes' : 'no'}
              onChange={(e) => setFormData({ ...formData, isAvailable: e.target.value === 'yes' })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="yes">Available</option>
              <option value="no">Out of Stock</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {CATEGORY_OPTIONS.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
            <input
              type="text"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="https://..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>{editingItem ? 'Update' : 'Add'} Item</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default ManageMenu