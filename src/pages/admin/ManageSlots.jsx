// src/pages/admin/ManageSlots.jsx

import React, { useState, useEffect } from 'react'
import { Clock, Users, Edit2, Save, X } from 'lucide-react'

import { getSlots } from '../../services/slotService'
import { supabase } from '../../lib/supabaseClient'

import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { useToast } from '../../context/ToastContext'

const ManageSlots = () => {

  const [slots, setSlots] = useState([])
  const [editingSlot, setEditingSlot] = useState(null)
  const [editValues, setEditValues] = useState({})

  const { addToast } = useToast()

  useEffect(() => {
    loadSlots()
  }, [])

  const loadSlots = async () => {
    try {
      const data = await getSlots()
      setSlots(data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleCapacityEdit = (slot) => {
    setEditingSlot(slot.id)
    setEditValues({ capacity: slot.max_students })
  }

  const handleSaveCapacity = async (slotId) => {

    const newCapacity = parseInt(editValues.capacity, 10)

    const slot = slots.find(s => s.id === slotId)

    if (newCapacity < slot.booked_students) {
      addToast('Capacity cannot be less than booked seats', 'error')
      return
    }

    const { error } = await supabase
      .from("slots")
      .update({ max_students: newCapacity })
      .eq("id", slotId)

    if (error) {
      addToast("Update failed", "error")
      return
    }

    setSlots(prev =>
      prev.map(slot =>
        slot.id === slotId
          ? { ...slot, max_students: newCapacity }
          : slot
      )
    )

    setEditingSlot(null)

    addToast('Slot capacity updated', 'success')
  }

  const getOccupancyColor = (percentage) => {

    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 70) return 'bg-yellow-500'
    return 'bg-green-500'

  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Slot Management</h1>
        <p className="text-gray-600 mt-1">Manage time slots and capacity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {slots.map(slot => {
          const occupancyPercentage = (slot.booked / slot.capacity) * 100
          return (
            <Card key={slot.id} hover>
              <CardBody className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-indigo-600">
                    <Clock size={20} />
                    <span className="font-semibold">{slot.time}</span>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-semibold ${slot.booked === slot.capacity ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    {slot.booked === slot.capacity ? 'Full' : 'Available'}
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Occupancy</span>
                    <span>{slot.booked}/{slot.capacity}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`${getOccupancyColor(occupancyPercentage)} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${occupancyPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  {editingSlot === slot.id ? (
                    <div className="flex items-center gap-2 w-full">
                      <input
                        type="number"
                        value={editValues.capacity}
                        onChange={(e) => setEditValues({ capacity: e.target.value })}
                        className="w-24 px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        min={slot.booked}
                      />
                      <Button size="sm" onClick={() => handleSaveCapacity(slot.id)} className="p-1">
                        <Save size={16} />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingSlot(null)} className="p-1">
                        <X size={16} />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-1 text-gray-600">
                        <Users size={16} />
                        <span className="text-sm">{slot.booked} booked</span>
                      </div>
                      <button 
                        onClick={() => handleCapacityEdit(slot)}
                        className="text-indigo-600 hover:text-indigo-700 transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </CardBody>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Slot Statistics</h3>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-indigo-600">{slots.length}</p>
              <p className="text-sm text-gray-500">Total Slots</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-indigo-600">
                {slots.reduce((sum, slot) => sum + slot.booked, 0)}
              </p>
              <p className="text-sm text-gray-500">Total Bookings Today</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-indigo-600">
                {slots.length > 0
                  ? `${Math.round((slots.reduce((sum, slot) => sum + (slot.booked / slot.capacity), 0) / slots.length) * 100)}%`
                  : '0%'}
              </p>
              <p className="text-sm text-gray-500">Average Occupancy</p>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

export default ManageSlots