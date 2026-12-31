import { jsPDF } from 'jspdf'
import type { Appointment, Payment } from '@/lib/types'
import { formatDate, formatDateTime, formatTime } from '@/lib/format'
import { SITE } from '@/lib/constants'

const NAVY: [number, number, number] = [11, 31, 58]
const BLUE: [number, number, number] = [29, 92, 229]
const TEAL: [number, number, number] = [14, 159, 142]
const SLATE: [number, number, number] = [91, 107, 124]
const LINE: [number, number, number] = [223, 231, 238]

function money(amount: number) {
  return `BDT ${Math.round(amount).toLocaleString('en-US')}`
}

export function downloadPaymentReceipt(payment: Payment, appointment: Appointment) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const M = 48

  // Header band
  doc.setFillColor(...BLUE)
  doc.rect(0, 0, W, 96, 'F')
  doc.setFillColor(...TEAL)
  doc.rect(0, 92, W, 4, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(24)
  doc.text('CareSync', M, 46)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.text('Specialist care, coordinated', M, 63)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(17)
  doc.text('PAYMENT RECEIPT', W - M, 46, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.text(`Receipt no. ${payment.id.slice(-8).toUpperCase()}`, W - M, 63, { align: 'right' })

  // Meta row
  let y = 128
  doc.setTextColor(...SLATE)
  doc.setFontSize(8.5)
  doc.text('BOOKING REFERENCE', M, y)
  doc.text('TRANSACTION ID', M + 180, y)
  doc.text('PAID ON', M + 360, y)
  doc.setTextColor(...NAVY)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10.5)
  doc.text(appointment.bookingRef, M, y + 15)
  doc.text(payment.transactionId || '—', M + 180, y + 15, { maxWidth: 170 })
  doc.text(payment.paidAt ? formatDateTime(payment.paidAt) : formatDateTime(payment.createdAt), M + 360, y + 15)

  // Divider
  y += 34
  doc.setDrawColor(...LINE)
  doc.setLineWidth(1)
  doc.line(M, y, W - M, y)

  // Billed to / Specialist
  y += 24
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(...SLATE)
  doc.text('BILLED TO', M, y)
  doc.text('SPECIALIST', W / 2 + 10, y)

  doc.setTextColor(...NAVY)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11.5)
  doc.text(appointment.patientName, M, y + 17)
  doc.text(appointment.doctorName, W / 2 + 10, y + 17)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(...SLATE)
  doc.text(appointment.patientEmail, M, y + 32, { maxWidth: 220 })
  if (appointment.patientPhone) doc.text(appointment.patientPhone, M, y + 46)
  doc.text(`${appointment.doctorSpecialization}`, W / 2 + 10, y + 32, { maxWidth: 220 })
  doc.text(`${appointment.clinic}`, W / 2 + 10, y + 46, { maxWidth: 220 })

  // Appointment details
  y += 86
  doc.setFillColor(245, 248, 251)
  doc.roundedRect(M, y, W - M * 2, 96, 8, 8, 'F')
  doc.setTextColor(...SLATE)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.text('CONSULTATION DATE', M + 16, y + 24)
  doc.text('TIME', M + 180, y + 24)
  doc.text('MODE', M + 285, y + 24)
  doc.text('STATUS', M + 400, y + 24)

  doc.setTextColor(...NAVY)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10.5)
  doc.text(formatDate(appointment.date, 'd MMM yyyy'), M + 16, y + 42)
  doc.text(`${formatTime(appointment.startTime)} – ${formatTime(appointment.endTime)}`, M + 180, y + 42)
  doc.text(appointment.mode === 'online' ? 'Online video' : 'In person', M + 285, y + 42)
  doc.text('Paid', M + 400, y + 42)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...SLATE)
  doc.text('Symptom summary', M + 16, y + 68)
  doc.setTextColor(...NAVY)
  doc.text(
    (appointment.symptoms ?? 'Not provided').slice(0, 120),
    M + 16,
    y + 82,
    { maxWidth: W - M * 2 - 32 }
  )

  // Charges table
  y += 120
  doc.setFillColor(...NAVY)
  doc.roundedRect(M, y, W - M * 2, 28, 6, 6, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('DESCRIPTION', M + 14, y + 18)
  doc.text('AMOUNT', W - M - 14, y + 18, { align: 'right' })

  y += 28
  doc.setTextColor(...NAVY)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(`${appointment.doctorDepartment.replace(/-/g, ' ')} consultation fee`, M + 14, y + 24)
  doc.text(money(payment.amount), W - M - 14, y + 24, { align: 'right' })
  doc.setDrawColor(...LINE)
  doc.line(M, y + 38, W - M, y + 38)
  doc.text('Platform / booking fee', M + 14, y + 56)
  doc.text(money(0), W - M - 14, y + 56, { align: 'right' })
  doc.line(M, y + 70, W - M, y + 70)

  y += 98
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('TOTAL PAID', M + 14, y)
  doc.setTextColor(...TEAL)
  doc.setFontSize(16)
  doc.text(money(payment.amount), W - M - 14, y, { align: 'right' })

  // Payment details
  y += 34
  doc.setTextColor(...SLATE)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  const gatewayLabel =
    payment.gateway === 'sslcommerz' ? 'SSLCommerz (card / mobile banking)' : 'CareSync sandbox simulator (test payment)'
  const lines = [
    `Payment method: ${gatewayLabel}`,
    payment.cardType ? `Instrument: ${payment.cardType}` : 'Instrument: Not recorded',
    payment.gatewayValidationId ? `Gateway validation: ${payment.gatewayValidationId}` : '',
  ].filter(Boolean)
  lines.forEach((line, index) => doc.text(line, M, y + index * 15))

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 70
  doc.setDrawColor(...LINE)
  doc.line(M, footerY, W - M, footerY)
  doc.setTextColor(...SLATE)
  doc.setFontSize(8)
  doc.text(
    'This receipt confirms a consultation payment processed through CareSync. Keep it for your records or employer reimbursement.',
    M,
    footerY + 18,
    { maxWidth: W - M * 2 }
  )
  doc.text(`${SITE.name} · ${SITE.supportEmail} · ${SITE.supportPhone}`, M, footerY + 40)
  doc.text(`Generated ${formatDateTime(new Date())}`, W - M, footerY + 40, { align: 'right' })

  doc.save(`CareSync-receipt-${appointment.bookingRef}.pdf`)
}
