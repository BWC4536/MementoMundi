import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
  Tailwind
} from '@react-email/components'
import * as React from 'react'

interface OrderConfirmationEmailProps {
  customerName?: string
  orderNumber?: string
  totalAmount?: number
  shippingAddress?: {
    line1?: string | null
    city?: string | null
    postal_code?: string | null
    country?: string | null
  }
}

export const OrderConfirmationEmail = ({
  customerName = 'Explorador',
  orderNumber = '#123456',
  totalAmount = 29.99,
  shippingAddress = { line1: 'Calle Falsa 123', city: 'Madrid', postal_code: '28000', country: 'ES' },
}: OrderConfirmationEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>¡Tus pegatinas de MementoMundi están en camino!</Preview>
      <Tailwind
        config={{
          theme: {
            extend: {
              colors: {
                cream: '#F2E8DE',
                navy: '#0B2130',
                orange: '#FA9223',
                coral: '#FFB4AD',
              },
            },
          },
        }}
      >
        <Body className="bg-cream my-auto mx-auto font-sans">
          <Container className="border border-solid border-navy/20 rounded mx-auto my-[40px] max-w-[465px] p-[20px]">
            <Heading className="text-navy text-[24px] font-normal text-center p-0 my-[30px] mx-0">
              <strong>MementoMundi</strong>
            </Heading>
            <Text className="text-navy text-[14px] leading-[24px]">
              ¡Hola {customerName}!
            </Text>
            <Text className="text-navy text-[14px] leading-[24px]">
              Hemos recibido tu pedido correctamente. En breve nos pondremos manos a la obra para preparar tu pack de pegatinas físicas.
            </Text>
            
            <Section className="bg-white p-6 rounded-xl border border-navy/10 my-[24px]">
              <Text className="text-navy font-bold text-[16px] m-0 mb-[12px]">
                Detalles del Pedido: {orderNumber}
              </Text>
              <Text className="text-navy/70 text-[14px] m-0 mb-[4px]">
                Total Pagado: {(totalAmount / 100).toFixed(2)}€
              </Text>
              <Text className="text-navy/70 text-[14px] m-0">
                Enviando a:<br />
                {shippingAddress?.line1}<br />
                {shippingAddress?.postal_code} {shippingAddress?.city}<br />
                {shippingAddress?.country}
              </Text>
            </Section>

            <Section className="text-center mt-[32px] mb-[32px]">
              <Link
                href="https://mementomundi.com/dashboard"
                className="bg-orange rounded-full text-navy text-[14px] font-bold no-underline text-center px-6 py-3 border-2 border-navy"
              >
                Ver mis viajes
              </Link>
            </Section>

            <Text className="text-navy/50 text-[12px] leading-[24px] text-center">
              Si tienes alguna duda, responde a este correo y te ayudaremos enseguida.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

export default OrderConfirmationEmail
