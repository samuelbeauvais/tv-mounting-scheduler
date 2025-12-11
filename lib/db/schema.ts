import { pgTable, text, timestamp, integer } from 'drizzle-orm/pg-core'

export const bookings = pgTable('bookings', {
  id: text('id').primaryKey(),

  // Service details
  serviceId: text('service_id').notNull(),
  serviceName: text('service_name').notNull(),
  servicePrice: integer('service_price').notNull(),

  // Customer information
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  address: text('address').notNull(),
  city: text('city').notNull(),
  zipCode: text('zip_code').notNull(),
  notes: text('notes').notNull().default(''),

  // Appointment details
  date: text('date').notNull(),
  timeSlot: text('time_slot').notNull(),

  // Metadata
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// TypeScript types inferred from schema
export type Booking = typeof bookings.$inferSelect
export type NewBooking = typeof bookings.$inferInsert
