'use client'

import { useState, useRef } from 'react'
import { Plus, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface PhotoUploaderProps {
  tripId: string
  stickersTotal: number
  stickersUsed: number
}

export function PhotoUploader({ tripId, stickersTotal, stickersUsed }: PhotoUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const supabase = createClient()

  const remaining = stickersTotal - stickersUsed
  const disabled = uploading || remaining <= 0

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Usuario no autenticado')

      // Generar nombre único para el archivo
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `${tripId}/${fileName}`

      // Subir archivo al bucket scrapbook-photos
      const { error: uploadError } = await supabase.storage
        .from('scrapbook-photos')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      // Obtener URL pública (asumiendo que las policies de RLS permiten a miembros verlas)
      const { data: urlData } = supabase.storage
        .from('scrapbook-photos')
        .getPublicUrl(filePath)

      // Crear entrada en scrapbook_entries
      const { error: insertError } = await supabase
        .from('scrapbook_entries')
        .insert({
          trip_id: tripId,
          photo_url: urlData.publicUrl,
          uploaded_by: user.id,
          display_order: stickersUsed + 1
        })

      if (insertError) throw insertError

      // Refrescar los datos de la página
      router.refresh()
    } catch (err) {
      console.error('Error al subir foto:', err)
      alert('Hubo un error al subir tu pegatina. Inténtalo de nuevo.')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <>
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled}
        className={`w-full inline-flex items-center justify-center gap-2
                   font-bold px-6 py-3.5 rounded-full border-2 border-navy
                   transition-all duration-200
                   ${disabled ? 'bg-orange/50 text-navy/50 cursor-not-allowed shadow-none' 
                             : 'bg-orange text-navy shadow-[0_8px_0_-2px_#0B2130] hover:translate-y-0.5 hover:shadow-[0_4px_0_-2px_#0B2130]'}`}
      >
        {uploading ? (
          <>
            <Loader2 size={18} strokeWidth={2.5} className="animate-spin" />
            Subiendo pegatina...
          </>
        ) : (
          <>
            <Plus size={18} strokeWidth={2.5} />
            {remaining > 0 ? 'Agregar pegatinas' : 'Libro completo'}
          </>
        )}
      </button>
    </>
  )
}
