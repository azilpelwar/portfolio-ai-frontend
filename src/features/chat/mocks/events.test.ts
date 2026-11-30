import { describe, expect, it } from 'vitest';
import type { StreamEvent } from '@/features/chat/contract';
import {
  ALL_SCENARIO_NAMES,
  getScenarioEvents,
  SCENARIOS_WITHOUT_DONE,
  type NamedScenario,
} from '@/features/chat/mocks/events';

const PAGE3_EVENT_TYPES = [
  'meta',
  'text_delta',
  'tool_start',
  'tool_end',
  'chart',
  'pending_action',
  'heartbeat',
  'usage',
  'error',
  'done',
] as const;

function assertOrdering(name: NamedScenario, events: StreamEvent[]): void {
  expect(events.length).toBeGreaterThan(0);
  expect(events[0]?.type).toBe('meta');
  expect(events[0]?.seq).toBe(0);

  let lastSeq = -1;
  for (const event of events) {
    expect(event.seq).toBe(lastSeq + 1);
    lastSeq = event.seq;
  }

  const usageIndexes = events
    .map((event, index) => (event.type === 'usage' ? index : -1))
    .filter((index) => index >= 0);
  const doneIndexes = events
    .map((event, index) => (event.type === 'done' ? index : -1))
    .filter((index) => index >= 0);

  if (SCENARIOS_WITHOUT_DONE.has(name)) {
    expect(doneIndexes).toHaveLength(0);
    expect(usageIndexes).toHaveLength(0);
    return;
  }

  expect(doneIndexes).toHaveLength(1);
  expect(doneIndexes[0]).toBe(events.length - 1);
  expect(usageIndexes).toHaveLength(1);
  expect(usageIndexes[0]).toBe(events.length - 2);
}

describe('mock chat scenarios', () => {
  it('includes every page-3 event type in at least one scenario', () => {
    const seen = new Set<string>();
    for (const name of ALL_SCENARIO_NAMES) {
      for (const event of getScenarioEvents(name, 1_700_000_000_000)) {
        seen.add(event.type);
      }
    }
    // unknownEventType also injects future_thing
    for (const type of PAGE3_EVENT_TYPES) {
      expect(seen.has(type), `missing event type ${type}`).toBe(true);
    }
  });

  it.each(ALL_SCENARIO_NAMES)('obeys ordering rules for %s', (name) => {
    const events = getScenarioEvents(name, 1_700_000_000_000);
    assertOrdering(name, events);
  });
});
