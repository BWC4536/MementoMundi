'use client'

import { useState } from 'react'
import { Loader2, ShoppingCart } from 'lucide-react'

interface CheckoutItem {
  name: string
  description: string
  price: number // en euros
  quantity?: number
}

interface CheckoutButtonProps {
  items: CheckoutItem[]
  text?: string
  className?: string
}

export function CheckoutButton({ 
  items, 
  text = 'Comprar ahora',
  className = 'w-full inline-flex items-center justify-center gap-2 bg-orange text-navy font-bold px-8 py-4 rounded-full border-2 border-navy shadow-[0_8px_0_-2px_#0B2130] transition hover:translate-y-1 hover:shadow-[0_2px_0_-2px_#0B2130]'
}: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleCheckout = async () => {
    try {
      setLoading(true)
      
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items }),
      })

      if (!response.ok) {
        throw new Error('Error al crear la sesión de pago')
      }

      const { url } = await response.json()
      
      // Redirigir al usuario al Checkout de Stripe
      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error('Checkout error:', error)
      alert('Hubo un error al iniciar el pago. Por favor, inténtalo de nuevo.')
      setLoading(false)
    }
  }

  return (
    <button 
      onClick={handleCheckout} 
      disabled={loading}
      className={`${className} ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
    >
      {loading ? (
        <Loader2 size={20} className="animate-spin" />
      ) : (
        <ShoppingCart size={20} />
      )}
      {loading ? 'Procesando...' : text}
    </button>
  )
}
