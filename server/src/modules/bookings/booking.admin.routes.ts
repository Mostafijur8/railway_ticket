import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { searchRegex, sendData } from '../admin/admin.helpers.js';
import { BOOKING_STATUSES, Booking } from './booking.model.js';

const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(BOOKING_STATUSES).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

export const bookingAdminRouter = Router();

bookingAdminRouter.get('/', validateRequest(listQuerySchema, 'query'), async (request, response) => {
  const { q, status, limit } = request.query as unknown as z.infer<typeof listQuerySchema>;
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) {
    const expression = searchRegex(q);
    filter.$or = [
      { bookingReference: expression },
      { trainName: expression },
      { trainNumber: expression },
      { fromStationName: expression },
      { toStationName: expression },
      { 'passengers.name': expression },
    ];
  }

  const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
  sendData(
    response,
    bookings.map((booking) => ({
      ...booking,
      passengerName: booking.passengers[0]?.name ?? '',
      passengerCount: booking.passengers.length,
    })),
  );
});

bookingAdminRouter.get('/:id', async (request, response) => {
  const booking = await Booking.findById(request.params.id).lean();
  if (!booking) {
    response.status(404).json({ status: 'error', error: { code: 'BOOKING_NOT_FOUND', message: 'Booking not found' } });
    return;
  }
  sendData(response, { ...booking, passengerName: booking.passengers[0]?.name ?? '' });
});
