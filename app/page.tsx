"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { CalendarIcon, Check, Tv, Wrench, Sparkles } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

const services = [
  {
    id: "basic",
    name: "Basic Mount",
    price: 149,
    description: "Professional TV mounting on standard walls",
    features: [
      'Mount TV up to 55"',
      "Standard wall installation",
      "Cable management",
      "Level & secure mounting",
      "1-year warranty",
    ],
    icon: Tv,
    popular: false,
  },
  {
    id: "premium",
    name: "Premium Mount",
    price: 249,
    description: "Advanced mounting with full cable concealment",
    features: [
      'Mount TV up to 75"',
      "Any wall type (brick, drywall, concrete)",
      "In-wall cable concealment",
      "Soundbar installation",
      "Smart TV setup assistance",
      "2-year warranty",
    ],
    icon: Wrench,
    popular: true,
  },
  {
    id: "custom",
    name: "Custom Installation",
    price: 399,
    description: "Complete home theater setup and customization",
    features: [
      "Mount any size TV",
      "Multi-room installation available",
      "Complete cable concealment",
      "Sound system integration",
      "Smart home device setup",
      "Custom shelving/components",
      "3-year warranty",
    ],
    icon: Sparkles,
    popular: false,
  },
]

const timeSlots = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"]

export default function BookingPage() {
  const [selectedService, setSelectedService] = useState<string | null>(null)
  const [date, setDate] = useState<Date>()
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [step, setStep] = useState<"service" | "schedule" | "contact">("service")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
    notes: "",
  })

  const handleServiceSelect = (serviceId: string) => {
    setSelectedService(serviceId)
    setStep("schedule")
  }

  const handleScheduleNext = () => {
    if (date && selectedTime) {
      setStep("contact")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const selectedServiceData = services.find((s) => s.id === selectedService)
      if (!selectedServiceData) {
        throw new Error('Service not found')
      }

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: selectedService,
          serviceName: selectedServiceData.name,
          servicePrice: selectedServiceData.price,
          date: date?.toISOString(),
          timeSlot: selectedTime,
          ...formData,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Booking failed')
      }

      const result = await response.json()
      console.log('Booking successful:', result)
      setSubmitSuccess(true)
    } catch (error) {
      console.error('Booking error:', error)
      alert(error instanceof Error ? error.message : 'Failed to submit booking. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto flex items-center justify-between px-4 py-4 lg:px-8">
          <div className="flex items-center gap-2">
            <Tv className="h-8 w-8" />
            <span className="text-xl font-semibold">Business Authentics TV Mounting Services</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              Philadelphia's Premier TV Installation
            </span>
            <Button variant="outline" size="sm">
              Call Us
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-accent py-16 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-balance lg:text-6xl">
              Professional TV Mounting Services
            </h1>
            <p className="mb-8 text-lg text-muted-foreground text-pretty">
              Expert installation with clean cable management. Same-day service available throughout Philadelphia.
            </p>
          </div>
        </div>
      </section>

      {/* Booking Flow */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8">
          {/* Progress Steps */}
          <div className="mx-auto mb-12 flex max-w-2xl items-center justify-center gap-4">
            <div
              className={cn(
                "flex items-center gap-2",
                step === "service" ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2",
                  step === "service" ? "border-primary bg-primary text-primary-foreground" : "border-muted",
                )}
              >
                1
              </div>
              <span className="hidden sm:inline">Select Service</span>
            </div>
            <div className="h-px w-12 bg-border" />
            <div
              className={cn(
                "flex items-center gap-2",
                step === "schedule" ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2",
                  step === "schedule" ? "border-primary bg-primary text-primary-foreground" : "border-muted",
                )}
              >
                2
              </div>
              <span className="hidden sm:inline">Pick Date & Time</span>
            </div>
            <div className="h-px w-12 bg-border" />
            <div
              className={cn(
                "flex items-center gap-2",
                step === "contact" ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2",
                  step === "contact" ? "border-primary bg-primary text-primary-foreground" : "border-muted",
                )}
              >
                3
              </div>
              <span className="hidden sm:inline">Your Details</span>
            </div>
          </div>

          {/* Step 1: Service Selection */}
          {step === "service" && (
            <div className="mx-auto max-w-6xl">
              <h2 className="mb-8 text-center text-3xl font-bold">Choose Your Service</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {services.map((service) => {
                  const Icon = service.icon
                  return (
                    <Card
                      key={service.id}
                      className={cn(
                        "relative flex flex-col transition-all hover:shadow-lg",
                        service.popular && "border-primary shadow-md",
                      )}
                    >
                      {service.popular && (
                        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Most Popular</Badge>
                      )}
                      <CardHeader>
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                          <Icon className="h-6 w-6 text-primary" />
                        </div>
                        <CardTitle>{service.name}</CardTitle>
                        <CardDescription>{service.description}</CardDescription>
                        <div className="mt-4">
                          <span className="text-3xl font-bold">${service.price}</span>
                        </div>
                      </CardHeader>
                      <CardContent className="flex-1">
                        <ul className="space-y-2">
                          {service.features.map((feature, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                      <CardFooter>
                        <Button
                          className="w-full"
                          variant={service.popular ? "default" : "outline"}
                          onClick={() => handleServiceSelect(service.id)}
                        >
                          Select Package
                        </Button>
                      </CardFooter>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}

          {/* Step 2: Schedule */}
          {step === "schedule" && (
            <div className="mx-auto max-w-3xl">
              <Button variant="ghost" onClick={() => setStep("service")} className="mb-4">
                ← Back to Services
              </Button>
              <Card>
                <CardHeader>
                  <CardTitle>Select Date & Time</CardTitle>
                  <CardDescription>Choose your preferred appointment date and time</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label className="mb-2 block">Select Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "PPP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={setDate}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  {date && (
                    <div>
                      <Label className="mb-2 block">Select Time</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {timeSlots.map((time) => (
                          <Button
                            key={time}
                            variant={selectedTime === time ? "default" : "outline"}
                            onClick={() => setSelectedTime(time)}
                            className="w-full"
                          >
                            {time}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  <Button className="w-full" disabled={!date || !selectedTime} onClick={handleScheduleNext}>
                    Continue to Contact Info
                  </Button>
                </CardFooter>
              </Card>
            </div>
          )}

          {/* Step 3: Contact Information */}
          {step === "contact" && (
            <div className="mx-auto max-w-2xl">
              <Button variant="ghost" onClick={() => setStep("schedule")} className="mb-4">
                ← Back to Schedule
              </Button>
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>We'll use this information to confirm your appointment</CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">Installation Address</Label>
                      <Input
                        id="address"
                        required
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          required
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="zipCode">Zip Code</Label>
                        <Input
                          id="zipCode"
                          required
                          value={formData.zipCode}
                          onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notes">Additional Notes (Optional)</Label>
                      <Textarea
                        id="notes"
                        placeholder="TV size, wall type, any special requirements..."
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      />
                    </div>

                    {/* Booking Summary */}
                    <div className="rounded-lg bg-muted p-4">
                      <h3 className="mb-2 font-semibold">Booking Summary</h3>
                      <div className="space-y-1 text-sm">
                        <p>
                          <span className="text-muted-foreground">Service: </span>
                          {services.find((s) => s.id === selectedService)?.name}
                        </p>
                        <p>
                          <span className="text-muted-foreground">Date: </span>
                          {date && format(date, "PPP")}
                        </p>
                        <p>
                          <span className="text-muted-foreground">Time: </span>
                          {selectedTime}
                        </p>
                        <p className="mt-2 text-lg font-semibold">
                          Total: ${services.find((s) => s.id === selectedService)?.price}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? "Submitting..." : "Confirm Booking"}
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </div>
          )}

          {/* Success State */}
          {submitSuccess && (
            <div className="mx-auto max-w-2xl">
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500">
                      <Check className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-green-900">Booking Confirmed!</CardTitle>
                      <CardDescription className="text-green-700">
                        We've sent a confirmation email to {formData.email}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-white p-4">
                    <h3 className="mb-3 font-semibold">Your Appointment Details</h3>
                    <div className="space-y-2 text-sm">
                      <p>
                        <span className="text-muted-foreground">Service: </span>
                        <strong>{services.find((s) => s.id === selectedService)?.name}</strong>
                      </p>
                      <p>
                        <span className="text-muted-foreground">Date: </span>
                        <strong>{date && format(date, "PPP")}</strong>
                      </p>
                      <p>
                        <span className="text-muted-foreground">Time: </span>
                        <strong>{selectedTime}</strong>
                      </p>
                      <p>
                        <span className="text-muted-foreground">Location: </span>
                        <strong>{formData.address}, {formData.city}, {formData.zipCode}</strong>
                      </p>
                      <p className="mt-3 text-base font-semibold text-green-900">
                        Total: ${services.find((s) => s.id === selectedService)?.price}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-lg bg-blue-50 p-4">
                    <h4 className="mb-2 font-semibold text-blue-900">What's Next?</h4>
                    <ul className="space-y-1 text-sm text-blue-800">
                      <li>• Check your email for booking confirmation</li>
                      <li>• Our team will contact you to confirm the appointment</li>
                      <li>• Prepare your TV and mounting location</li>
                      <li>• Be available at the scheduled time</li>
                    </ul>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    onClick={() => {
                      setSubmitSuccess(false)
                      setStep("service")
                      setSelectedService(null)
                      setDate(undefined)
                      setSelectedTime(null)
                      setFormData({
                        name: "",
                        email: "",
                        phone: "",
                        address: "",
                        city: "",
                        zipCode: "",
                        notes: "",
                      })
                    }}
                  >
                    Book Another Appointment
                  </Button>
                </CardFooter>
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4 text-center lg:px-8">
          <p className="text-sm text-muted-foreground">
            © 2025 Business Authentics TV Mounting Services. Licensed & Insured. Serving Philadelphia & Surrounding
            Areas.
          </p>
        </div>
      </footer>
    </div>
  )
}
