import { AdminResource } from '@/components/admin-resource';
export default function AdminBookingsPage() {
  return (
    <AdminResource
      title="Bookings"
      description="Booking records and their verified journey and payment states."
      endpoint="admin/bookings"
      columns={[
        { key: 'bookingReference', label: 'Reference' },
        { key: 'passengerName', label: 'Passenger' },
        { key: 'trainName', label: 'Train' },
        { key: 'journeyDate', label: 'Journey date' },
        { key: 'status', label: 'Booking status' },
        { key: 'paymentStatus', label: 'Payment status' },
      ]}
    />
  );
}
