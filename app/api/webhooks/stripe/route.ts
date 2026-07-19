import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe } from '@/lib/stripe'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { resend } from '@/lib/resend'
import { OrderConfirmationEmail } from '@/components/emails/OrderConfirmation'
import * as React from 'react'

export async function POST(req: Request) {
  const body = await req.text()
  const headersList = await headers()
  const signature = headersList.get('stripe-signature')

  let event: Stripe.Event

  try {
    if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
      throw new Error('Falta la firma de Stripe o el webhook secret')
    }
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (err: any) {
    console.error(`⚠️ Webhook signature verification failed.`, err.message)
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 })
  }

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session

    const userId = session.metadata?.userId
    const amountTotal = session.amount_total || 0
    const paymentIntentId = session.payment_intent as string | null
    const shippingDetails = (session as any).shipping_details
    const customerEmail = session.customer_details?.email

    if (userId) {
      try {
        const { data: orderData, error } = await supabaseAdmin.from('orders').insert({
          user_id: userId,
          stripe_session_id: session.id,
          stripe_payment_intent_id: paymentIntentId,
          total_amount_cents: amountTotal,
          status: 'paid',
          shipping_address: shippingDetails?.address as any,
          shipping_email: customerEmail,
          shipping_phone: session.customer_details?.phone,
          currency: session.currency || 'eur',
          paid_at: new Date().toISOString()
        }).select().single()

        if (error) throw error

        console.log(`✅ Orden creada para el usuario ${userId}`)

        // ✉️ Enviar correo de confirmación con Resend
        if (customerEmail) {
          const customerName = session.customer_details?.name || 'Explorador'
          
          await resend.emails.send({
            from: 'MementoMundi <pedidos@mementomundi.com>', // Cambiar por dominio verificado
            to: customerEmail,
            subject: `¡Pedido Confirmado! #${orderData.id.split('-')[0]}`,
            react: React.createElement(OrderConfirmationEmail, {
              customerName,
              orderNumber: `#${orderData.id.split('-')[0]}`,
              totalAmount: amountTotal,
              shippingAddress: shippingDetails?.address as any
            })
          })
          console.log(`✉️ Correo de confirmación enviado a ${customerEmail}`)
        }

      } catch (err) {
        console.error('Error procesando la orden en Supabase/Resend:', err)
      }
    }
  }

  return new NextResponse('Webhook recibido', { status: 200 })
}
