// src/pages/Landing.jsx
import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, ShoppingBag, QrCode, TrendingUp } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card, CardBody } from '../components/ui/Card'

const Landing = () => {
  const features = [
    { icon: Clock, title: 'Skip the Queue', description: 'Pre-order your meals and pick them up at your chosen time slot.' },
    { icon: ShoppingBag, title: 'Diverse Menu', description: 'Choose from a wide variety of delicious and healthy options.' },
    { icon: QrCode, title: 'QR Code Checkout', description: 'Scan and collect your order instantly with zero contact.' },
    { icon: TrendingUp, title: 'Real-time Analytics', description: 'Track sales, popular items, and manage inventory efficiently.' }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(251,146,60,0.2),transparent_32%),radial-gradient(circle_at_80%_20%,rgba(239,68,68,0.15),transparent_28%),radial-gradient(circle_at_50%_95%,rgba(22,163,74,0.12),transparent_35%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="text-center animate-slide-up max-w-4xl mx-auto">
            <p className="inline-flex items-center rounded-full bg-orange-100 text-orange-700 border border-orange-200 px-4 py-1.5 text-sm font-semibold mb-6">
              Campus Dining, Upgraded
            </p>
            <h1 className="font-display text-5xl md:text-7xl font-black bg-gradient-to-r from-orange-600 via-amber-600 to-red-600 bg-clip-text text-transparent mb-6 leading-tight">
              Smart College Canteen
            </h1>
            <p className="text-lg md:text-xl text-stone-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              Pre-order your meals, book time slots, and skip the waiting line. 
              The smartest way to enjoy campus dining.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup">
                <Button size="lg" className="flex items-center gap-2 min-w-48 justify-center">
                  Get Started <ArrowRight size={20} />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg" className="min-w-48 justify-center">
                  Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl font-black text-stone-900 mb-4">Why Choose Smart Canteen?</h2>
          <p className="text-stone-600 max-w-2xl mx-auto">Fast service, great food, and a smoother lunch experience for students and staff.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} hover>
              <CardBody className="p-6 text-center">
                <div className="gradient-bg w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="text-white" size={28} />
                </div>
                <h3 className="text-xl font-semibold text-stone-900 mb-2">{feature.title}</h3>
                <p className="text-stone-600">{feature.description}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="gradient-bg mx-4 sm:mx-6 lg:mx-8 rounded-3xl mb-20 shadow-[0_20px_50px_rgba(239,68,68,0.2)]">
        <div className="max-w-4xl mx-auto px-6 py-16 text-center text-white">
          <h2 className="font-display text-3xl font-black mb-4">Ready to revolutionize your lunch break?</h2>
          <p className="text-lg opacity-90 mb-8">Join thousands of students who already save time with Smart Canteen</p>
          <Link to="/signup">
            <Button variant="secondary" size="lg" className="bg-white text-orange-700 hover:bg-orange-50">
              Sign Up Now
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Landing