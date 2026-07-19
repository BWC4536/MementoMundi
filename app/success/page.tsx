import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-[8px_8px_0_0_#0B2130] border-2 border-navy text-center max-w-md w-full">
        <CheckCircle2 size={64} className="text-teal mx-auto mb-6" />
        <h1 className="font-display font-black text-navy text-3xl mb-4">
          ¡Pedido Confirmado!
        </h1>
        <p className="font-grown text-navy/70 mb-8">
          Tu pago se ha procesado correctamente. En breve recibirás un correo con la confirmación de tu pedido de pegatinas de MementoMundi.
        </p>
        <Link 
          href="/dashboard"
          className="inline-flex justify-center items-center w-full bg-orange text-navy font-bold py-4 rounded-full border-2 border-navy shadow-[0_6px_0_-2px_#0B2130] transition hover:translate-y-1 hover:shadow-[0_2px_0_-2px_#0B2130]"
        >
          Volver a mis viajes
        </Link>
      </div>
    </div>
  )
}
