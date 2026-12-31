import type { OperatorAnalytics, VerificationStatus } from '@/lib/types'

export interface OperatorContext {
  analytics: OperatorAnalytics
  doctor: {
    id: string
    name: string
    image: string | null
    department: string
    verificationStatus: VerificationStatus
    verified: boolean
    rejectionReason: string | null
    status: 'active' | 'suspended'
  }
}
