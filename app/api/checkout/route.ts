import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const body = await req.json()
    const { items, successUrl, cancelUrl } = body

    if (!items || items.length === 0) {
      return new NextResponse('Items are required', { status: 400 })
    }

    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    // Creamos los line_items para Stripe basados en la cesta/plan
    const lineItems = items.map((item: any) => ({
      price_data: {
        currency: 'eur',
        product_data: {
          name: item.name || 'Pack Pegatinas MementoMundi',
          description: item.description || 'Pack personalizado de memorias',
        },
        unit_amount: Math.round(item.price * 100), // Stripe price in cents
      },
      quantity: item.quantity || 1,
    }))

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'paypal', 'link'],
      billing_address_collection: 'required',
      shipping_address_collection: {
        allowed_countries: ['ES', 'PT', 'FR', 'IT', 'DE', 'GB', 'US'],
      },
      line_items: lineItems,
      mode: 'payment',
      success_url: `${origin}${successUrl || '/success'}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${cancelUrl || '/cart'}`,
      metadata: {
        userId: user.id,
      },
      customer_email: user.email,
    })

    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    console.error('Stripe checkout error:', error)
    return new NextResponse(error.message || 'Internal Error', { status: 500 })
  }
}
