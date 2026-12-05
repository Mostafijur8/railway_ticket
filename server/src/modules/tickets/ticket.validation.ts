import { z } from 'zod';
import { objectIdSchema } from '../admin/admin.validation.js';

export const ticketParamsSchema = z.object({ ticketId: objectIdSchema });
export const bookingTicketParamsSchema = z.object({ bookingId: objectIdSchema });
