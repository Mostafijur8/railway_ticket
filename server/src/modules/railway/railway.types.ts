import type { Types } from 'mongoose';
import type { CoachClass } from '../coaches/coach.model.js';

export type StationSummary = {
  _id: Types.ObjectId;
  name: string;
  code: string;
  city?: string;
  isActive?: boolean;
};

export type RouteStopSummary = {
  station: StationSummary;
  sequence: number;
  distanceKm: number;
  arrivalOffsetMinutes: number;
  departureOffsetMinutes: number;
};

export type RouteWithStops = {
  _id: Types.ObjectId;
  name: string;
  code: string;
  isActive: boolean;
  stops: RouteStopSummary[];
};

export type TrainSummary = {
  _id: Types.ObjectId;
  name: string;
  number: string;
  type: string;
  isActive: boolean;
};

export type ScheduleWithTrain = {
  _id: Types.ObjectId;
  train: TrainSummary;
  route: Types.ObjectId;
  departureTime: string;
  daysOfWeek: number[];
  isActive: boolean;
};

export type ScheduleContext = {
  scheduleId: string;
  schedule: Pick<ScheduleWithTrain, '_id' | 'isActive' | 'daysOfWeek' | 'departureTime'>;
  route: RouteWithStops;
  train: TrainSummary;
  journeyDate: string;
  fromIndex: number;
  toIndex: number;
  fromStop: RouteStopSummary;
  toStop: RouteStopSummary;
  segments: number[];
  distanceKm: number;
  routeDistanceKm: number;
  departureTime: string;
  arrivalTime: string;
  departureDayOffset: number;
  arrivalDayOffset: number;
  durationMinutes: number;
};

export type SeatCandidate = {
  seatId: string;
  coachId: string;
  coachNumber: string;
  seatNumber: string;
  class: CoachClass;
};

export type ClassAvailability = {
  class: CoachClass;
  baseFare: number;
  fare: number;
  availableSeats: number;
  coachCount: number;
  currency: string;
  seats: SeatCandidate[];
};
