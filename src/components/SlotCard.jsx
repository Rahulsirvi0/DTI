// src/components/SlotCard.jsx
import React from 'react'
import { Clock, Users } from 'lucide-react'
import { Card, CardBody } from './ui/Card'
import { Button } from './ui/Button'

export const SlotCard = ({ slot, onSelect, isSelected }) => {
  const availableSeats = slot.capacity - slot.booked
  const isFull = availableSeats === 0
  const occupancyPercentage = (slot.booked / slot.capacity) * 100

  const handleClick = () => {
    console.log('SlotCard clicked:', slot.id, 'isFull:', isFull)
    if (!isFull) {
      onSelect(slot)
    }
  }

  return (
    <Card hover className={`cursor-pointer transition-all ${isSelected ? 'ring-2 ring-indigo-500 shadow-lg' : ''}`} onClick={handleClick}>
      <CardBody className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2 text-indigo-600">
            <Clock size={18} />
            <span className="font-semibold">{slot.time}</span>
          </div>
          <div className={`px-2 py-1 rounded-full text-xs font-semibold ${
            isFull ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
          }`}>
            {isFull ? 'Full' : `${availableSeats} seats left`}
          </div>
        </div>
        
        <div className="mb-3">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Occupancy</span>
            <span>{slot.booked}/{slot.capacity}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${occupancyPercentage}%` }}
            />
          </div>
        </div>

        <Button 
          variant={isFull ? 'secondary' : 'primary'}
          size="sm"
          className="w-full"
          disabled={isFull}
          onClick={(e) => {
            e.stopPropagation()
            console.log('Button clicked for slot:', slot.id)
            if (!isFull) {
              onSelect(slot)
            }
          }}
        >
          <Users size={16} className="mr-2" />
          {isFull ? 'Slot Full' : isSelected ? 'Selected' : 'Select Slot'}
        </Button>
      </CardBody>
    </Card>
  )
}