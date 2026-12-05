import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { requireAuth } from '../auth/auth.middleware.js';
import { sendData } from '../admin/admin.helpers.js';
import { getTicketForBooking, getTicketForUser } from './ticket.service.js';
import { bookingTicketParamsSchema, ticketParamsSchema } from './ticket.validation.js';

export const ticketRouter = Router();

ticketRouter.use(requireAuth);

ticketRouter.get(
  '/booking/:bookingId',
  validateRequest(bookingTicketParamsSchema, 'params'),
  async (request, response) => {
    const { bookingId } = request.params as z.infer<typeof bookingTicketParamsSchema>;
    const isAdmin = request.authUser!.role === 'ADMIN' || request.authUser!.role === 'SUPER_ADMIN';
    const ticket = await getTicketForBooking(bookingId, request.authUser!.id, isAdmin);
    sendData(response, ticket);
  },
);

ticketRouter.get('/:ticketId', validateRequest(ticketParamsSchema, 'params'), async (request, response) => {
  const { ticketId } = request.params as z.infer<typeof ticketParamsSchema>;
  const isAdmin = request.authUser!.role === 'ADMIN' || request.authUser!.role === 'SUPER_ADMIN';
  const ticket = await getTicketForUser(ticketId, request.authUser!.id, isAdmin);
  sendData(response, ticket);
});
