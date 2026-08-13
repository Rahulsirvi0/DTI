// src/components/TokenCard.jsx
import React from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Clock, MapPin, Receipt } from 'lucide-react'
import { Card, CardBody } from './ui/Card'
import { Button } from './ui/Button'

export const TokenCard = ({ token, onDownload }) => {
  return (
    <Card className="overflow-hidden">
      <div className="gradient-bg p-6 text-white text-center">
        <h3 className="text-sm uppercase tracking-wider opacity-90">Your Token Number</h3>
        <p className="text-5xl font-bold mt-2">{token.tokenNumber}</p>
      </div>
      <CardBody className="p-6">
        <div className="flex justify-center mb-6">
          <QRCodeSVG value={token.qrCode || token.id} size={160} />
        </div>
        
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-gray-600">
            <Clock size={18} />
            <span>Pickup Time: <strong>{token.slotTime}</strong></span>
          </div>
          <div className="flex items-center gap-3 text-gray-600">
            <MapPin size={18} />
            <span>Location: <strong>Main Canteen, Ground Floor</strong></span>
          </div>
          <div className="flex items-center gap-3 text-gray-600">
            <Receipt size={18} />
            <span>Order ID: <strong>{token.orderId}</strong></span>
          </div>
        </div>

        <Button variant="primary" onClick={onDownload} className="w-full">
          Download Token
        </Button>
      </CardBody>
    </Card>
  )
}