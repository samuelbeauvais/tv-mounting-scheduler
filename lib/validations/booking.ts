import { z } from 'zod'

export const bookingSchema = z.object({
  // Service details
  serviceId: z.enum(['basic', 'premium', 'custom'], {
    errorMap: () => ({ message: 'Please select a valid service package' }),
  }),
  serviceName: z.string().min(1, 'Service name is required'),
  servicePrice: z.number().positive('Service price must be positive'),

  // Customer information
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z
    .string()
    .min(10, 'Phone number must be at least 10 digits')
    .regex(/^[\d\s()+-]+$/, 'Invalid phone number format'),
  address: z.string().min(5, 'Please provide a complete address'),
  city: z.string().min(2, 'City is required'),
  zipCode: z.string().min(5, 'Valid zip code is required'),
  notes: z.string().optional().default(''),

  // Appointment details
  date: z
    .string()
    .refine((date) => {
      const appointmentDate = new Date(date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return appointmentDate >= today
    }, 'Appointment date must be in the future'),
  timeSlot: z.enum(
    [
      '9:00 AM',
      '10:00 AM',
      '11:00 AM',
      '12:00 PM',
      '1:00 PM',
      '2:00 PM',
      '3:00 PM',
      '4:00 PM',
      '5:00 PM',
    ],
    {
      errorMap: () => ({ message: 'Please select a valid time slot' }),
    }
  ),
})

export type BookingFormData = z.infer<typeof bookingSchema>
