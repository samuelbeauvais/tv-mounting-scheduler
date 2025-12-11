import { eq, desc } from 'drizzle-orm'
import { db } from './index'
import { bookings, type Booking } from './schema'

// Booking functions
export async function createBooking(
  booking: Omit<Booking, 'id' | 'createdAt' | 'status' | 'updatedAt'>
): Promise<Booking> {
  const newBooking = {
    ...booking,
    id: `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    status: 'pending' as const,
  }

  const result = await db.insert(bookings).values(newBooking).returning()
  return result[0]
}

export async function getBookings(): Promise<Booking[]> {
  return db.select().from(bookings).orderBy(desc(bookings.createdAt))
}

export async function getBookingById(id: string): Promise<Booking | null> {
  const result = await db.select().from(bookings).where(eq(bookings.id, id))
  return result[0] || null
}

export async function updateBookingStatus(
  id: string,
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
): Promise<Booking | null> {
  const result = await db
    .update(bookings)
    .set({ status, updatedAt: new Date() })
    .where(eq(bookings.id, id))
    .returning()

  return result[0] || null
}
