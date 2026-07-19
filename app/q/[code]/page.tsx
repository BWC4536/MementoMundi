import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

interface PageProps {
  params: Promise<{ code: string }>
}

export default async function QRCodeRedirect({ params }: PageProps) {
  const { code } = await params
  
  if (!code) {
    redirect('/')
  }

  const supabase = await createClient()

  // Buscar si el código ya está vinculado a un viaje
  const { data: qrData, error } = await supabase
    .from('qr_codes')
    .select('trip_id')
    .eq('code', code)
    .single()

  if (qrData?.trip_id) {
    // Incrementar el contador de escaneos (opcional pero útil para métricas)
    await supabase.rpc('increment_qr_scan_count', { qr_code_input: code }).catch(() => {})
    
    // Redirigir al viaje existente
    redirect(`/viaje/${qrData.trip_id}`)
  } else {
    // Si no se encuentra, es un pack nuevo sin vincular
    redirect(`/nuevo-viaje?qrCode=${code}`)
  }
}
