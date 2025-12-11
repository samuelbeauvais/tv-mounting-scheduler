import { NextRequest, NextResponse } from 'next/server'
import { createBooking, getBookings } from '@/lib/db/queries'
import { sendBookingConfirmation, sendBookingNotificationToAdmin } from '@/lib/email'
import { bookingSchema } from '@/lib/validations/booking'
import { ZodError } from 'zod'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate request body with Zod
    const validatedData = bookingSchema.parse(body)

    // Create booking in database
    const booking = await createBooking({
      serviceId: validatedData.serviceId,
      serviceName: validatedData.serviceName,
      servicePrice: validatedData.servicePrice,
      name: validatedData.name,
      email: validatedData.email,
      phone: validatedData.phone,
      address: validatedData.address,
      city: validatedData.city,
      zipCode: validatedData.zipCode,
      date: validatedData.date,
      timeSlot: validatedData.timeSlot,
      notes: validatedData.notes || '',
    })

    // Send email notifications (async, don't block on errors)
    Promise.all([
      sendBookingConfirmation(booking),
      sendBookingNotificationToAdmin(booking),
    ]).catch((error) => {
      console.error('Error sending emails:', error)
      // Don't fail the request if emails fail
    })

    return NextResponse.json({ success: true, booking }, { status: 201 })
  } catch (error) {
    console.error('Error creating booking:', error)

    // Handle Zod validation errors
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
        { status: 400 }
      )
    }

    // Handle other errors
    return NextResponse.json(
      { error: 'Failed to create booking. Please try again.' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Check if database is configured
    if (!process.env.POSTGRES_URL) {
      console.warn('Database not configured - returning empty bookings array')
      return NextResponse.json({
        bookings: [],
        warning: 'Database not configured. Please set POSTGRES_URL in .env.local'
      })
    }

    const bookings = await getBookings()
    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Error fetching bookings:', error)
    // Return empty array instead of error for better UX
    return NextResponse.json({
      bookings: [],
      error: 'Failed to fetch bookings - database may not be configured'
    })
  }
}
