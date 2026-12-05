import { Types } from 'mongoose';
import { Coach, COACH_CLASSES, type CoachClass } from '../coaches/coach.model.js';
import { Fare } from '../fares/fare.model.js';
import { Route } from '../routes/route.model.js';
import { Schedule } from '../schedules/schedule.model.js';
import { Seat } from '../seats/seat.model.js';
import { SeatOccupancy } from '../bookings/seat-occupancy.model.js';
import { ServiceError } from '../../utils/service-error.js';
import {
  addMinutesToClock,
  formatDuration,
  isPastJourneyDate,
  journeyDateTime,
  parseDateOnly,
  weekdayOfDate,
} from '../../utils/time.js';
import type {
  ClassAvailability,
  RouteWithStops,
  ScheduleContext,
  ScheduleWithTrain,
  SeatCandidate,
  StationSummary,
  TrainSummary,
} from './railway.types.js';

type PopulatedSchedule = Omit<ScheduleWithTrain, 'route'> & { route: RouteWithStops };

type SearchSchedule = ScheduleWithTrain;

type CoachDocument = {
  _id: Types.ObjectId;
  train: Types.ObjectId;
  number: string;
  class: CoachClass;
  seatCount: number;
  isActive: boolean;
};

type SeatDocument = {
  _id: Types.ObjectId;
  coach: Types.ObjectId;
  number: string;
  isActive: boolean;
};

type FareDocument = {
  _id: Types.ObjectId;
  route: Types.ObjectId;
  class: CoachClass;
  amount: number;
  currency: string;
  isActive: boolean;
};

type OccupancyDocument = {
  schedule: Types.ObjectId;
  journeyDate: string;
  seat: Types.ObjectId;
  occupiedSegments: Array<{
    segment: number;
    expiresAt: Date | null;
  }>;
};

export type ScheduleSearchInput = {
  fromStation: string;
  toStation: string;
  journeyDate: string;
};

export type ScheduleSearchResult = {
  scheduleId: string;
  trainId: string;
  trainName: string;
  trainNumber: string;
  trainType: string;
  routeId: string;
  routeName: string;
  routeCode: string;
  fromStation: { id: string; name: string; code: string };
  toStation: { id: string; name: string; code: string };
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;
  departureDayOffset: number;
  arrivalDayOffset: number;
  duration: string;
  durationMinutes: number;
  distanceKm: number;
  classes: ClassAvailability[];
  availableClasses: CoachClass[];
  lowestFare: number | null;
};

const stationPopulation = { path: 'stops.station', select: 'name code city isActive' };

export function calculateSegmentFare(baseAmount: number, segmentDistanceKm: number, routeDistanceKm: number): number {
  if (baseAmount <= 0) return 0;
  if (routeDistanceKm <= 0 || segmentDistanceKm >= routeDistanceKm) return Math.round(baseAmount);
  const ratio = Math.max(0, Math.min(1, segmentDistanceKm / routeDistanceKm));
  return Math.max(1, Math.round(baseAmount * ratio));
}

export async function searchSchedules(input: ScheduleSearchInput): Promise<ScheduleSearchResult[]> {
  assertJourneyDate(input.journeyDate);
  const weekday = weekdayOfDate(input.journeyDate);

  const routes = (await Route.find({ isActive: true })
    .populate(stationPopulation)
    .lean()) as unknown as RouteWithStops[];

  const routeMatches = routes
    .map((route) => ({ route, indexes: stopIndexes(route, input.fromStation, input.toStation) }))
    .filter((entry): entry is { route: RouteWithStops; indexes: { fromIndex: number; toIndex: number } } =>
      Boolean(entry.indexes),
    );

  if (routeMatches.length === 0) return [];

  const routeById = new Map(routeMatches.map((entry) => [entry.route._id.toString(), entry]));
  const schedules = (await Schedule.find({
    route: { $in: routeMatches.map((entry) => entry.route._id) },
    isActive: true,
    daysOfWeek: weekday,
  })
    .populate({ path: 'train', select: 'name number type isActive' })
    .lean()) as unknown as SearchSchedule[];

  const contexts: ScheduleContext[] = [];
  for (const schedule of schedules) {
    const match = routeById.get(schedule.route.toString());
    if (!match || !schedule.train?.isActive) continue;
    const context = buildContext(schedule, match.route, schedule.train, input.journeyDate, match.indexes);
    if (context) contexts.push(context);
  }

  if (contexts.length === 0) return [];

  const availability = await getClassAvailabilityForContexts(contexts, input.journeyDate);
  const results = contexts
    .map((context) => {
      const classes = availability.get(context.scheduleId) ?? [];
      if (classes.length === 0) return null;
      return toSearchResult(context, classes);
    })
    .filter((result): result is ScheduleSearchResult => result !== null);

  return results.sort((left, right) => departureSortValue(left) - departureSortValue(right));
}

export async function getScheduleContext(
  scheduleId: string,
  fromStation: string,
  toStation: string,
  journeyDate: string,
): Promise<ScheduleContext> {
  assertJourneyDate(journeyDate);
  const schedule = await loadSchedule(scheduleId);
  if (!schedule.train?.isActive) {
    throw new ServiceError(409, 'TRAIN_INACTIVE', 'This train is not currently available');
  }
  if (!schedule.route?.isActive) {
    throw new ServiceError(409, 'ROUTE_INACTIVE', 'This route is not currently available');
  }

  const indexes = stopIndexes(schedule.route, fromStation, toStation);
  if (!indexes) {
    throw new ServiceError(400, 'INVALID_SEGMENT', 'The selected stations are not in the required order on this route');
  }

  const context = buildContext(schedule, schedule.route, schedule.train, journeyDate, indexes);
  if (!context) {
    throw new ServiceError(409, 'SCHEDULE_NOT_OPERATING', 'This service does not operate on the selected date');
  }
  return context;
}

export async function getScheduleDetails(
  scheduleId: string,
  fromStation: string,
  toStation: string,
  journeyDate: string,
): Promise<ScheduleSearchResult & { stops: Array<Record<string, unknown>> }> {
  const context = await getScheduleContext(scheduleId, fromStation, toStation, journeyDate);
  const availability = await getClassAvailabilityForContexts([context], journeyDate);
  const classes = availability.get(context.scheduleId) ?? [];
  return {
    ...toSearchResult(context, classes),
    stops: context.route.stops
      .slice()
      .sort((left, right) => left.sequence - right.sequence)
      .map((stop) => ({
        stationId: stop.station._id.toString(),
        name: stop.station.name,
        code: stop.station.code,
        city: stop.station.city ?? '',
        sequence: stop.sequence,
        distanceKm: stop.distanceKm,
        arrivalOffsetMinutes: stop.arrivalOffsetMinutes,
        departureOffsetMinutes: stop.departureOffsetMinutes,
      })),
  };
}

export async function getClassAvailability(
  context: ScheduleContext,
): Promise<ClassAvailability[]> {
  const availability = await getClassAvailabilityForContexts([context], context.journeyDate);
  return availability.get(context.scheduleId) ?? [];
}

export async function getClassAvailabilityForContexts(
  contexts: ScheduleContext[],
  journeyDate: string,
): Promise<Map<string, ClassAvailability[]>> {
  const result = new Map<string, ClassAvailability[]>();
  if (contexts.length === 0) return result;

  const trainIds = uniqueObjectIds(contexts.map((context) => context.train._id));
  const routeIds = uniqueObjectIds(contexts.map((context) => context.route._id));
  const scheduleIds = uniqueObjectIds(contexts.map((context) => context.schedule._id));

  const coaches = (await Coach.find({ train: { $in: trainIds }, isActive: true }).lean()) as unknown as CoachDocument[];
  const coachIds = coaches.map((coach) => coach._id);
  const seats = (await Seat.find({ coach: { $in: coachIds }, isActive: true }).lean()) as unknown as SeatDocument[];
  const seatIds = seats.map((seat) => seat._id);
  const fares = (await Fare.find({ route: { $in: routeIds }, isActive: true }).lean()) as unknown as FareDocument[];
  const occupancies = (await SeatOccupancy.find({
    schedule: { $in: scheduleIds },
    journeyDate,
    seat: { $in: seatIds },
  }).lean()) as unknown as OccupancyDocument[];

  const coachById = new Map(coaches.map((coach) => [coach._id.toString(), coach]));
  const seatsByCoach = new Map<string, SeatDocument[]>();
  for (const seat of seats) {
    const key = seat.coach.toString();
    const list = seatsByCoach.get(key) ?? [];
    list.push(seat);
    seatsByCoach.set(key, list);
  }

  const fareByRouteClass = new Map(
    fares.map((fare) => [`${fare.route.toString()}:${fare.class}`, fare]),
  );
  const occupancyByScheduleSeat = new Map<string, OccupancyDocument['occupiedSegments']>();
  for (const occupancy of occupancies) {
    occupancyByScheduleSeat.set(
      `${occupancy.schedule.toString()}:${occupancy.seat.toString()}`,
      occupancy.occupiedSegments,
    );
  }

  const now = new Date();
  for (const context of contexts) {
    const trainId = context.train._id.toString();
    const routeId = context.route._id.toString();
    const classes: ClassAvailability[] = [];

    for (const classCode of COACH_CLASSES) {
      const fare = fareByRouteClass.get(`${routeId}:${classCode}`);
      if (!fare) continue;

      const classCoaches = coaches
        .filter((coach) => coach.train.toString() === trainId && coach.class === classCode)
        .sort((left, right) => compareNumericStrings(left.number, right.number));
      if (classCoaches.length === 0) continue;

      const candidates: SeatCandidate[] = [];
      for (const coach of classCoaches) {
        const coachSeats = (seatsByCoach.get(coach._id.toString()) ?? [])
          .slice()
          .sort((left, right) => compareNumericStrings(left.number, right.number));
        for (const seat of coachSeats) {
          const entries = occupancyByScheduleSeat.get(
            `${context.scheduleId}:${seat._id.toString()}`,
          );
          if (hasActiveOverlap(entries, context.segments, now)) continue;
          candidates.push({
            seatId: seat._id.toString(),
            coachId: coach._id.toString(),
            coachNumber: coach.number,
            seatNumber: seat.number,
            class: classCode,
          });
        }
      }

      classes.push({
        class: classCode,
        baseFare: fare.amount,
        fare: calculateSegmentFare(fare.amount, context.distanceKm, context.routeDistanceKm),
        availableSeats: candidates.length,
        coachCount: classCoaches.length,
        currency: fare.currency,
        seats: candidates,
      });
    }

    result.set(context.scheduleId, classes);
  }

  return result;
}

export function isSeatAvailable(
  entries: OccupancyDocument['occupiedSegments'] | undefined,
  segments: number[],
  now = new Date(),
): boolean {
  return !hasActiveOverlap(entries, segments, now);
}

async function loadSchedule(scheduleId: string): Promise<PopulatedSchedule> {
  const schedule = (await Schedule.findById(scheduleId)
    .populate({ path: 'train', select: 'name number type isActive' })
    .populate({
      path: 'route',
      populate: stationPopulation,
    })
    .lean()) as unknown as PopulatedSchedule | null;

  if (!schedule) {
    throw new ServiceError(404, 'SCHEDULE_NOT_FOUND', 'This scheduled service was not found');
  }
  return schedule;
}

function buildContext(
  schedule: { _id: Types.ObjectId; isActive: boolean; daysOfWeek: number[]; departureTime: string },
  route: RouteWithStops,
  train: TrainSummary,
  journeyDate: string,
  indexes: { fromIndex: number; toIndex: number },
): ScheduleContext | null {
  if (!schedule.isActive || !route.isActive || !train.isActive) return null;
  if (!schedule.daysOfWeek.includes(weekdayOfDate(journeyDate))) return null;

  const stops = route.stops.slice().sort((left, right) => left.sequence - right.sequence);
  const fromStop = stops[indexes.fromIndex];
  const toStop = stops[indexes.toIndex];
  if (!fromStop || !toStop) return null;
  if (fromStop.station.isActive === false || toStop.station.isActive === false) return null;

  const departure = addMinutesToClock(schedule.departureTime, fromStop.departureOffsetMinutes);
  const arrival = addMinutesToClock(schedule.departureTime, toStop.arrivalOffsetMinutes);
  const durationMinutes = toStop.arrivalOffsetMinutes - fromStop.departureOffsetMinutes;
  if (durationMinutes <= 0) return null;
  if (journeyDateTime(journeyDate, departure.time, departure.dayOffset) <= new Date()) return null;

  const routeDistanceKm = stops[stops.length - 1].distanceKm - stops[0].distanceKm;
  const distanceKm = toStop.distanceKm - fromStop.distanceKm;
  const segments = Array.from(
    { length: indexes.toIndex - indexes.fromIndex },
    (_, index) => indexes.fromIndex + index,
  );

  return {
    scheduleId: schedule._id.toString(),
    schedule,
    route,
    train,
    journeyDate,
    fromIndex: indexes.fromIndex,
    toIndex: indexes.toIndex,
    fromStop,
    toStop,
    segments,
    distanceKm,
    routeDistanceKm,
    departureTime: departure.time,
    arrivalTime: arrival.time,
    departureDayOffset: departure.dayOffset,
    arrivalDayOffset: arrival.dayOffset,
    durationMinutes,
  };
}

function stopIndexes(
  route: RouteWithStops,
  fromStation: string,
  toStation: string,
): { fromIndex: number; toIndex: number } | null {
  const stops = route.stops.slice().sort((left, right) => left.sequence - right.sequence);
  const fromIndex = stops.findIndex((stop) => stationId(stop.station) === fromStation);
  const toIndex = stops.findIndex((stop) => stationId(stop.station) === toStation);
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= toIndex) return null;
  return { fromIndex, toIndex };
}

function stationId(station: StationSummary | Types.ObjectId): string {
  return station instanceof Types.ObjectId ? station.toString() : station._id.toString();
}

function hasActiveOverlap(
  entries: OccupancyDocument['occupiedSegments'] | undefined,
  segments: number[],
  now: Date,
): boolean {
  if (!entries?.length) return false;
  return entries.some((entry) => {
    if (!segments.includes(entry.segment)) return false;
    if (entry.expiresAt === null || entry.expiresAt === undefined) return true;
    return new Date(entry.expiresAt).getTime() > now.getTime();
  });
}

function toSearchResult(context: ScheduleContext, classes: ClassAvailability[]): ScheduleSearchResult {
  const availableFares = classes.filter((entry) => entry.availableSeats > 0).map((entry) => entry.fare);
  return {
    scheduleId: context.scheduleId,
    trainId: context.train._id.toString(),
    trainName: context.train.name,
    trainNumber: context.train.number,
    trainType: context.train.type,
    routeId: context.route._id.toString(),
    routeName: context.route.name,
    routeCode: context.route.code,
    fromStation: {
      id: context.fromStop.station._id.toString(),
      name: context.fromStop.station.name,
      code: context.fromStop.station.code,
    },
    toStation: {
      id: context.toStop.station._id.toString(),
      name: context.toStop.station.name,
      code: context.toStop.station.code,
    },
    journeyDate: context.journeyDate,
    departureTime: context.departureTime,
    arrivalTime: context.arrivalTime,
    departureDayOffset: context.departureDayOffset,
    arrivalDayOffset: context.arrivalDayOffset,
    duration: formatDuration(context.durationMinutes),
    durationMinutes: context.durationMinutes,
    distanceKm: context.distanceKm,
    classes,
    availableClasses: classes.filter((entry) => entry.availableSeats > 0).map((entry) => entry.class),
    lowestFare: availableFares.length > 0 ? Math.min(...availableFares) : null,
  };
}

function departureSortValue(result: ScheduleSearchResult): number {
  const [hour, minute] = result.departureTime.split(':').map(Number);
  return result.departureDayOffset * 1440 + hour * 60 + minute;
}

function assertJourneyDate(value: string): void {
  if (!parseDateOnly(value)) {
    throw new ServiceError(400, 'INVALID_JOURNEY_DATE', 'Journey date must use YYYY-MM-DD format');
  }
  if (isPastJourneyDate(value)) {
    throw new ServiceError(400, 'JOURNEY_DATE_IN_PAST', 'Journey date cannot be in the past');
  }
}

function uniqueObjectIds(values: Types.ObjectId[]): Types.ObjectId[] {
  return [...new Map(values.map((value) => [value.toString(), value])).values()];
}

function compareNumericStrings(left: string, right: string): number {
  const leftNumber = Number(left);
  const rightNumber = Number(right);
  if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) return leftNumber - rightNumber;
  return left.localeCompare(right);
}
