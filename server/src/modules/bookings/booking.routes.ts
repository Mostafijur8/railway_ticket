import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { requireAuth, requireRole, requireSameOrigin } from '../auth/auth.middleware.js';
import { recordAudit, sendData } from '../admin/admin.helpers.js';
import { createBooking, expireStaleBookings, getBookingForUser, listMyBookings } from './booking.service.js';
import {
  bookingParamsSchema,
  createBookingSchema,
  myBookingsQuerySchema,
} from './booking.validation.js';
import { ServiceError } from '../../utils/service-error.js';

export const bookingRouter = Router();

bookingRouter.post(
  '/',
  requireSameOrigin,
  requireAuth,
  requireRole('PASSENGER', 'ADMIN', 'SUPER_ADMIN'),
  validateRequest(createBookingSchema),
  async (request, response) => {
    const idempotencyKey = request.get('idempotency-key')?.trim();
    if (!idempotencyKey || !/^[A-Za-z0-9._:-]{8,120}$/.test(idempotencyKey)) {
      throw new ServiceError(
        400,
        'IDEMPOTENCY_KEY_REQUIRED',
        'A valid Idempotency-Key header is required to create a booking',
      );
    }

    const booking = await createBooking(
      request.authUser!.id,
      request.body as z.infer<typeof createBookingSchema>,
      idempotencyKey,
    );
    const bookingId = String(booking.id ?? (booking._id as { toString(): string } | undefined)?.toString() ?? '');
    await recordAudit(
      request,
      'CREATE',
      'booking',
      bookingId,
      `Created booking ${String(booking.bookingReference ?? '')} with status ${String(booking.status ?? '')}`,
    );
    sendData(response, { ...booking, bookingId }, 201);
  },
);

bookingRouter.get(
  '/my-bookings',
  requireAuth,
  validateRequest(myBookingsQuerySchema, 'query'),
  async (request, response) => {
    await expireStaleBookings();
    const result = await listMyBookings(
      request.authUser!.id,
      request.query as unknown as z.infer<typeof myBookingsQuerySchema>,
    );
    sendData(response, result);
  },
);

bookingRouter.get(
  '/:id',
  requireAuth,
  validateRequest(bookingParamsSchema, 'params'),
  async (request, response) => {
    await expireStaleBookings();
    const { id } = request.params as z.infer<typeof bookingParamsSchema>;
    const isAdmin = request.authUser!.role === 'ADMIN' || request.authUser!.role === 'SUPER_ADMIN';
    const booking = await getBookingForUser(id, request.authUser!.id, isAdmin);
    sendData(response, booking);
  },
);
