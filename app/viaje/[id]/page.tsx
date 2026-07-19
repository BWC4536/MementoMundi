import { MapPin, Camera, Share2 } from 'lucide-react'
import { Navbar } from '@/components/Navbar'
import { MotionSection } from '@/components/ui/MotionSection'
import { StickerBadge } from '@/components/ui/StickerBadge'
import { PhotoUploader } from '@/components/PhotoUploader'
import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ViajePage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  // Verify auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Fetch real trip data
  const { data: tripData, error } = await supabase
    .from('trips')
    .select(`
      *,
      trip_members (
        user_id,
        profiles ( full_name )
      ),
      scrapbook_entries (
        id,
        photo_url,
        caption
      )
    `)
    .eq('id', id)
    .single()

  if (error || !tripData) {
    notFound()
  }

  // Transform data for UI
  const stickersUsed = tripData.scrapbook_entries?.length || 0
  const stickersTotal = tripData.stickers_total || 50
  const progress = Math.round((stickersUsed / stickersTotal) * 100)

  // Extract participants (including owner if needed, but here we just list names from members)
  const participants = tripData.trip_members
    ?.map((m: any) => m.profiles?.full_name || 'Viajero') || []

  // Ensure owner is included if not explicitly in trip_members
  if (participants.length === 0) {
    participants.push('Propietario')
  }

  const photoRotations = [-3, 2, -1, 3, -2, 1]

  // We should also check if current user is owner or member to allow uploads
  // const canUpload = tripData.owner_id === user.id || tripData.trip_members.some((m: any) => m.user_id === user.id)

  return (
    <div className="min-h-screen bg-cream text-navy">
      <Navbar user={{ displayName: user.email?.split('@')[0] || 'User', initial: user.email?.[0]?.toUpperCase() || 'U' }} />

      {/* Cover hero */}
      <MotionSection className="relative overflow-hidden">
        <div className="grain absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="max-w-md mx-auto px-4 pt-6 pb-4">
          <div
            className="relative w-full h-52 rounded-2xl overflow-hidden border-2 border-navy
                       shadow-[8px_8px_0_0_#0B2130]"
            style={{
              background: `linear-gradient(135deg, ${tripData.color}, ${tripData.color}cc, #066F84)`,
            }}
          >
            {/* Subtle texture overlay */}
            <div className="absolute inset-0 grain opacity-30 pointer-events-none" aria-hidden />

            {/* Center icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-cream/90 rounded-full p-6 border-2 border-navy
                              shadow-[4px_4px_0_#0B2130]">
                <span className="text-4xl">{tripData.emoji || '📸'}</span>
              </div>
            </div>

            {/* Floating sticker */}
            <div
              className="absolute top-4 right-4 float-slow"
              style={{ ['--r' as string]: '8deg' } as React.CSSProperties}
            >
              <StickerBadge color="orange" rotate={8} size="sm">
                {stickersUsed}/{stickersTotal}
              </StickerBadge>
            </div>
          </div>
        </div>

        {/* Title + place */}
        <div className="max-w-md mx-auto px-6 pb-6">
          <h1 className="font-display font-black text-navy text-4xl leading-tight mb-1">
            {tripData.name.split(' ')[0]}
            <span className="block italic text-orange">
              {tripData.name.split(' ').slice(1).join(' ')}
            </span>
          </h1>
          <p className="font-grown text-sm text-navy/65 inline-flex items-center gap-1.5 mt-1">
            <MapPin size={14} strokeWidth={2.25} />
            {tripData.place}
          </p>
        </div>
      </MotionSection>

      {/* Stats */}
      <MotionSection className="px-4 pb-6" delay={0.1}>
        <div className="max-w-md mx-auto grid grid-cols-3 gap-3">
          {[
            { value: stickersUsed, label: 'Pegatinas', color: 'text-orange' },
            { value: participants.length, label: 'Viajeros', color: 'text-teal-dark' },
            { value: Math.max(0, stickersTotal - stickersUsed), label: 'Restantes', color: 'text-coral' },
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-card border-2 border-navy/15 rounded-2xl p-3.5 text-center
                         shadow-[6px_6px_0_0_#0B2130]
                         transition hover:-translate-y-1"
            >
              <p className={`font-display font-black text-3xl leading-none mb-1 ${stat.color}`}>
                {stat.value}
              </p>
              <p className="font-grown text-[10px] font-bold uppercase tracking-wider text-navy/55">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </MotionSection>

      {/* Progress */}
      <MotionSection className="px-6 pb-6" delay={0.15}>
        <div className="max-w-md mx-auto">
          <div className="flex justify-between font-grown text-xs font-bold uppercase tracking-wide text-navy/55 mb-2">
            <span>Progreso</span>
            <span className="text-orange">{progress}%</span>
          </div>
          <div className="h-3 rounded-full bg-navy/10 border border-navy/20 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange to-coral transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </MotionSection>

      {/* Participants */}
      <MotionSection className="px-6 pb-6" delay={0.2}>
        <div className="max-w-md mx-auto">
          <p className="font-grown text-xs font-bold uppercase tracking-[0.18em] text-navy/55 mb-3">
            Viajeros
          </p>
          <div className="flex gap-2 flex-wrap">
            {participants.map((p: any, i: number) => (
              <div
                key={i}
                className="w-11 h-11 rounded-full flex items-center justify-center
                           text-white font-display font-black text-base
                           border-2 border-navy"
                style={{
                  background: ['#5CA4A4', '#FA9223', '#FFB4AD', '#066FB4'][i % 4],
                  boxShadow: '3px 3px 0 #0B2130',
                }}
                title={p}
              >
                {p[0].toUpperCase()}
              </div>
            ))}
          </div>
        </div>
      </MotionSection>

      {/* Photos / Scrapbook */}
      <MotionSection className="px-4 pb-8" delay={0.25}>
        <div className="max-w-md mx-auto">
          <p className="font-grown text-xs font-bold uppercase tracking-[0.18em] text-navy/55 mb-4 px-2">
            Momentos capturados
          </p>
          {tripData.scrapbook_entries && tripData.scrapbook_entries.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 px-2">
              {tripData.scrapbook_entries.map((entry: any, i: number) => (
                <div
                  key={entry.id}
                  className="polaroid w-full transition cursor-pointer
                             hover:-translate-y-2 hover:rotate-0"
                  style={{ transform: `rotate(${photoRotations[i % photoRotations.length]}deg)` }}
                >
                  <div className="relative aspect-square w-full bg-navy/10 rounded-sm overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={entry.photo_url}
                      alt={entry.caption || 'Recuerdo de viaje'}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                  {entry.caption && (
                    <p className="font-display italic text-center mt-2 text-navy text-sm">
                      {entry.caption}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-navy/5 border-2 border-dashed border-navy/20 rounded-xl p-8 text-center">
              <Camera className="mx-auto text-navy/40 mb-3" size={32} />
              <p className="font-grown text-sm text-navy/60">
                Aún no has agregado ninguna pegatina a tu viaje.
              </p>
            </div>
          )}
        </div>
      </MotionSection>

      {/* CTAs */}
      <MotionSection className="px-6 pb-24" delay={0.3}>
        <div className="max-w-md mx-auto space-y-3">
          <PhotoUploader 
            tripId={tripData.id} 
            stickersTotal={stickersTotal} 
            stickersUsed={stickersUsed} 
          />
          <button
            className="w-full inline-flex items-center justify-center gap-2
                       bg-navy text-cream font-bold px-6 py-3.5 rounded-full
                       border-2 border-navy
                       shadow-[0_8px_0_-2px_#FA9223]
                       transition hover:translate-y-0.5 hover:shadow-[0_4px_0_-2px_#FA9223]"
          >
            <Share2 size={18} strokeWidth={2.25} />
            Compartir en RRSS
          </button>
        </div>
      </MotionSection>
    </div>
  )
}
