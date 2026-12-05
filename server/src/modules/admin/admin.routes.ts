import { Router } from 'express';
import { requireAuth, requireRole, requireSameOrigin } from '../auth/auth.middleware.js';
import { User } from '../users/user.model.js';
import { userAdminRouter } from '../users/user.routes.js';
import { Station } from '../stations/station.model.js';
import { stationAdminRouter } from '../stations/station.routes.js';
import { Train } from '../trains/train.model.js';
import { trainAdminRouter } from '../trains/train.routes.js';
import { Route } from '../routes/route.model.js';
import { routeAdminRouter } from '../routes/route.routes.js';
import { Schedule } from '../schedules/schedule.model.js';
import { scheduleAdminRouter } from '../schedules/schedule.routes.js';
import { Coach } from '../coaches/coach.model.js';
import { coachAdminRouter } from '../coaches/coach.routes.js';
import { Seat } from '../seats/seat.model.js';
import { seatAdminRouter } from '../seats/seat.routes.js';
import { Fare } from '../fares/fare.model.js';
import { fareAdminRouter } from '../fares/fare.routes.js';
import { Booking } from '../bookings/booking.model.js';
import { bookingAdminRouter } from '../bookings/booking.admin.routes.js';
import { Payment } from '../payments/payment.model.js';
import { paymentAdminRouter } from '../payments/payment.admin.routes.js';
import { Cancellation } from '../cancellations/cancellation.model.js';
import { cancellationAdminRouter } from '../cancellations/cancellation.admin.routes.js';
import { Refund } from '../refunds/refund.model.js';
import { refundAdminRouter } from '../refunds/refund.admin.routes.js';
import { AuditLog } from './audit-log.model.js';
import { sendData } from './admin.helpers.js';

export const adminRouter = Router();

adminRouter.use(requireSameOrigin, requireAuth, requireRole('ADMIN', 'SUPER_ADMIN'));

adminRouter.use('/users', userAdminRouter);
adminRouter.use('/stations', stationAdminRouter);
adminRouter.use('/trains', trainAdminRouter);
adminRouter.use('/routes', routeAdminRouter);
adminRouter.use('/schedules', scheduleAdminRouter);
adminRouter.use('/coaches', coachAdminRouter);
adminRouter.use('/seats', seatAdminRouter);
adminRouter.use('/fares', fareAdminRouter);
adminRouter.use('/bookings', bookingAdminRouter);
adminRouter.use('/payments', paymentAdminRouter);
adminRouter.use('/cancellations', cancellationAdminRouter);
adminRouter.use('/refunds', refundAdminRouter);

adminRouter.get('/reports', async (_request, response) => {
  const [
    totalUsers,
    totalPassengers,
    totalAdmins,
    totalStations,
    activeStations,
    totalTrains,
    activeTrains,
    totalRoutes,
    activeRoutes,
    totalSchedules,
    activeSchedules,
    totalCoaches,
    totalSeats,
    totalFares,
    totalBookings,
    confirmedBookings,
    cancelledBookings,
    successfulPayments,
    totalRefunds,
    refundedAmount,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'PASSENGER' }),
    User.countDocuments({ role: { $in: ['ADMIN', 'SUPER_ADMIN'] } }),
    Station.countDocuments(),
    Station.countDocuments({ isActive: true }),
    Train.countDocuments(),
    Train.countDocuments({ isActive: true }),
    Route.countDocuments(),
    Route.countDocuments({ isActive: true }),
    Schedule.countDocuments(),
    Schedule.countDocuments({ isActive: true }),
    Coach.countDocuments(),
    Seat.countDocuments(),
    Fare.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'CONFIRMED' }),
    Booking.countDocuments({ status: 'CANCELLED' }),
    Payment.countDocuments({ status: 'SUCCESS' }),
    Refund.countDocuments({ status: 'COMPLETED' }),
    Refund.aggregate<{ total: number }>([
      { $match: { status: 'COMPLETED' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]).then((result) => result[0]?.total ?? 0),
  ]);

  sendData(response, {
    totalUsers,
    totalPassengers,
    totalAdmins,
    totalStations,
    activeStations,
    totalTrains,
    activeTrains,
    totalRoutes,
    activeRoutes,
    totalSchedules,
    activeSchedules,
    totalCoaches,
    totalSeats,
    totalFares,
    totalBookings,
    confirmedBookings,
    cancelledBookings,
    successfulPayments,
    totalRefunds,
    refundedAmount,
    generatedAt: new Date(),
  });
});

adminRouter.get('/audit-logs', requireRole('SUPER_ADMIN'), async (_request, response) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(200).lean();
  sendData(response, logs);
});
