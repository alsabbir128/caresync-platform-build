import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { SandboxCheckout } from '@/components/sandbox-checkout'
import { COLLECTIONS, getDb } from '@/lib/server/mongodb'
import type { PaymentDoc } from '@/lib/server/documents'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sandbox Payment',
  robots: { index: false, follow: false },
}

export default async function SandboxPaymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ transactionId: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { transactionId } = await params
  const sp = await searchParams
  const tokenParam = sp.token
  const token = Array.isArray(tokenParam) ? tokenParam[0] : tokenParam

  if (tokenParam && !token) notFound()

  const db = await getDb()
  const payment = await db.collection<PaymentDoc>(COLLECTIONS.payments).findOne({
    transactionId,
    gateway: 'sandbox',
  })
  if (!payment || !token) notFound()

  if (payment.status === 'paid') {
    redirect(`/payment/success?ref=${encodeURIComponent(payment.bookingRef)}`)
  }
  if (payment.status === 'failed' || payment.status === 'cancelled') {
    redirect(
      `/payment/failed?ref=${encodeURIComponent(payment.bookingRef)}&reason=${encodeURIComponent(
        'This payment session has already been closed. Start a new payment from your appointment.'
      )}`
    )
  }

  return (
    <section className="py-8 sm:py-12">
      <div className="shell">
        <SandboxCheckout
          transactionId={payment.transactionId}
          token={token}
          bookingRef={payment.bookingRef}
          amount={payment.amount}
          doctorName={payment.doctorName}
          patientName={payment.patientName}
        />
      </div>
    </section>
  )
}
