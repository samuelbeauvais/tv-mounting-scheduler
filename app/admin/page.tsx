'use client'

import { useState, useEffect } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Search,
  Eye,
  Calendar,
  DollarSign,
  User,
  MapPin,
} from 'lucide-react'
import { format } from 'date-fns'
import type { Booking } from '@/lib/db/schema'

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Fetch bookings
  useEffect(() => {
    fetchBookings()
  }, [])

  async function fetchBookings() {
    try {
      const res = await fetch('/api/bookings')
      if (!res.ok) {
        throw new Error('Failed to fetch bookings')
      }
      const data = await res.json()
      setBookings(data.bookings || [])
      setFilteredBookings(data.bookings || [])
    } catch (error) {
      console.error('Failed to fetch bookings:', error)
      // Set empty array so UI still works
      setBookings([])
      setFilteredBookings([])
    } finally {
      setIsLoading(false)
    }
  }

  // Filter bookings
  useEffect(() => {
    let filtered = bookings

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((b) => b.status === statusFilter)
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (b) =>
          b.name.toLowerCase().includes(query) ||
          b.email.toLowerCase().includes(query) ||
          b.phone.includes(query) ||
          b.address.toLowerCase().includes(query) ||
          b.serviceName.toLowerCase().includes(query)
      )
    }

    setFilteredBookings(filtered)
  }, [bookings, searchQuery, statusFilter])

  async function updateBookingStatus(id: string, newStatus: Booking['status']) {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!res.ok) throw new Error('Failed to update')

      // Optimistic update
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
      )
    } catch (error) {
      console.error('Failed to update booking status:', error)
      alert('Failed to update booking status')
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'default'
      case 'completed':
        return 'secondary'
      case 'cancelled':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Bookings</CardDescription>
            <CardTitle className="text-3xl">{stats.total}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending</CardDescription>
            <CardTitle className="text-3xl">{stats.pending}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Confirmed</CardDescription>
            <CardTitle className="text-3xl">{stats.confirmed}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completed</CardDescription>
            <CardTitle className="text-3xl">{stats.completed}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Bookings Table */}
      <Card>
        <CardHeader>
          <CardTitle>Bookings</CardTitle>
          <CardDescription>
            Manage and view all customer bookings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, phone, address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : filteredBookings.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground"
                    >
                      No bookings found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{booking.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {booking.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{booking.serviceName}</TableCell>
                      <TableCell>
                        <div>
                          <div>
                            {format(new Date(booking.date), 'MMM dd, yyyy')}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {booking.timeSlot}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={booking.status}
                          onValueChange={(value) =>
                            updateBookingStatus(
                              booking.id,
                              value as Booking['status']
                            )
                          }
                        >
                          <SelectTrigger className="w-[130px]">
                            <Badge
                              variant={getStatusBadgeVariant(booking.status)}
                            >
                              {booking.status}
                            </Badge>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>${booking.servicePrice}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Booking Detail Dialog */}
      <Dialog
        open={!!selectedBooking}
        onOpenChange={() => setSelectedBooking(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
            <DialogDescription>
              Complete information for this booking
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <User className="h-4 w-4 text-muted-foreground" />
                      Customer Information
                    </div>
                    <div className="mt-2 space-y-1 text-sm">
                      <p>
                        <strong>Name:</strong> {selectedBooking.name}
                      </p>
                      <p>
                        <strong>Email:</strong> {selectedBooking.email}
                      </p>
                      <p>
                        <strong>Phone:</strong> {selectedBooking.phone}
                      </p>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      Location
                    </div>
                    <div className="mt-2 text-sm">
                      <p>{selectedBooking.address}</p>
                      <p>
                        {selectedBooking.city}, {selectedBooking.zipCode}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      Service Details
                    </div>
                    <div className="mt-2 space-y-1 text-sm">
                      <p>
                        <strong>Service:</strong> {selectedBooking.serviceName}
                      </p>
                      <p>
                        <strong>Date:</strong>{' '}
                        {format(
                          new Date(selectedBooking.date),
                          'MMMM dd, yyyy'
                        )}
                      </p>
                      <p>
                        <strong>Time:</strong> {selectedBooking.timeSlot}
                      </p>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      Payment
                    </div>
                    <div className="mt-2 text-sm">
                      <p>
                        <strong>Price:</strong> ${selectedBooking.servicePrice}
                      </p>
                      <p>
                        <strong>Status:</strong>{' '}
                        <Badge
                          variant={getStatusBadgeVariant(
                            selectedBooking.status
                          )}
                        >
                          {selectedBooking.status}
                        </Badge>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              {selectedBooking.notes && (
                <div>
                  <div className="text-sm font-medium">Additional Notes</div>
                  <div className="mt-2 rounded-md bg-muted p-3 text-sm">
                    {selectedBooking.notes}
                  </div>
                </div>
              )}
              <div className="text-xs text-muted-foreground">
                <p>
                  Created:{' '}
                  {format(
                    new Date(selectedBooking.createdAt),
                    'MMM dd, yyyy HH:mm'
                  )}
                </p>
                <p>
                  Updated:{' '}
                  {format(
                    new Date(selectedBooking.updatedAt),
                    'MMM dd, yyyy HH:mm'
                  )}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
