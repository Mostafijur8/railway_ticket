import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const timetable = JSON.parse(readFileSync(
  new URL('../src/data/bangladesh-public-timetable-2026-08-24.json', import.meta.url),
  'utf8',
));

test('public timetable snapshot contains 50 valid directional train records', () => {
  assert.equal(timetable.source, 'TrainJatri');
  assert.equal(timetable.services.length, 25);

  const directions = timetable.services.flatMap((service) => service.directions);
  assert.equal(directions.length, 50);
  assert.equal(new Set(directions.map(({ number }) => number)).size, 50);
  assert.ok(directions.every(({ number }) => /^\d+$/.test(number)));

  for (const service of timetable.services) {
    assert.ok(service.name.length > 0);
    assert.match(service.sourceUrl, /^https:\/\/www\.trainjatri\.com\/trains\//);

    for (const direction of service.directions) {
      assert.equal(direction.stops[0].departureOffsetMinutes, 0);
      assert.ok(direction.stops.length >= 2);
      assert.ok(direction.daysOfWeek.length > 0);
      assert.equal(new Set(direction.daysOfWeek).size, direction.daysOfWeek.length);
      assert.ok(direction.daysOfWeek.every((day) => Number.isInteger(day) && day >= 0 && day <= 6));

      let previousArrival = -1;
      let previousDistance = -1;
      for (const stop of direction.stops) {
        assert.ok(stop.station.length > 0);
        assert.ok(stop.arrivalOffsetMinutes >= previousArrival);
        assert.ok(stop.departureOffsetMinutes >= stop.arrivalOffsetMinutes);
        assert.ok(stop.distanceKm >= previousDistance);
        previousArrival = stop.arrivalOffsetMinutes;
        previousDistance = stop.distanceKm;
      }

      assert.ok(previousDistance > 0);
      assert.ok(direction.durationMinutes >= previousArrival);
    }
  }
});
