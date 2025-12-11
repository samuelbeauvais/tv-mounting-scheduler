import { Resend } from 'resend'
import { render } from '@react-email/render'
import BookingConfirmationEmail from './templates/booking-confirmation'
import BookingAdminNotificationEmail from './templates/booking-admin-notification'
import type { Booking } from '../db/schema'

// Lazy initialize Resend to avoid build-time errors
let resendClient: Resend | null = null
function getResendClient() {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      console.warn('RESEND_API_KEY is not set - emails will not be sent')
      return null
    }
    resendClient = new Resend(apiKey)
  }
  return resendClient
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@businessauthenticstv.com'
const BUSINESS_EMAIL = process.env.BUSINESS_EMAIL || 'info@businessauthenticstv.com'

export async function sendBookingConfirmation(booking: Booking): Promise<void> {
  try {
    const resend = getResendClient()
    if (!resend) {
      console.warn('Skipping booking confirmation email - Resend not configured')
      return
    }

    const html = await render(
      BookingConfirmationEmail({
        name: booking.name,
        serviceName: booking.serviceName,
        servicePrice: booking.servicePrice,
        date: booking.date,
        timeSlot: booking.timeSlot,
        address: booking.address,
        city: booking.city,
        zipCode: booking.zipCode,
        notes: booking.notes,
      })
    )

    await resend.emails.send({
      from: `Business Authentics TV Mounting <${BUSINESS_EMAIL}>`,
      to: booking.email,
      subject: 'Your TV Mounting Appointment is Confirmed',
      html,
    })

    console.log(`Booking confirmation email sent to ${booking.email}`)
  } catch (error) {
    console.error('Failed to send booking confirmation email:', error)
    // Don't throw - we don't want email failures to break the booking process
  }
}

export async function sendBookingNotificationToAdmin(booking: Booking): Promise<void> {
  try {
    const resend = getResendClient()
    if (!resend) {
      console.warn('Skipping admin notification email - Resend not configured')
      return
    }

    const html = await render(
      BookingAdminNotificationEmail({
        id: booking.id,
        name: booking.name,
        email: booking.email,
        phone: booking.phone,
        serviceName: booking.serviceName,
        servicePrice: booking.servicePrice,
        date: booking.date,
        timeSlot: booking.timeSlot,
        address: booking.address,
        city: booking.city,
        zipCode: booking.zipCode,
        notes: booking.notes,
        createdAt: booking.createdAt,
      })
    )

    await resend.emails.send({
      from: `Business Authentics TV Mounting <${BUSINESS_EMAIL}>`,
      to: ADMIN_EMAIL,
      subject: `New Booking from ${booking.name} - ${booking.date}`,
      html,
    })

    console.log(`Admin notification email sent to ${ADMIN_EMAIL}`)
  } catch (error) {
    console.error('Failed to send admin notification email:', error)
    // Don't throw - we don't want email failures to break the booking process
  }
}
