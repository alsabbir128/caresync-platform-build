import { Baby, Bone, Brain, HeartPulse, Sparkles, Stethoscope, type LucideIcon } from 'lucide-react'
import { cn } from 'cn'

const ICONS: Record<string, LucideIcon> = {
  'heart-pulse': HeartPulse,
  brain: Brain,
  baby: Baby,
  sparkles: Sparkles,
  bone: Bone,
  stethoscope: Stethoscope,
}

export function DepartmentIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = ICONS[icon] ?? Stethoscope
  return <Icon className={cn('size-5', className)} aria-hidden="true" />
}
