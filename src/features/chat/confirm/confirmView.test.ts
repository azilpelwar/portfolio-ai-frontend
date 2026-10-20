import { describe, expect, it } from 'vitest';
import {
  expiryAnnouncement,
  formatCountdown,
  mapConfirmResult,
  parseExpiresAt,
  remainingMs,
  stateLabel,
} from '@/features/chat/confirm/confirmView';

describe('mapConfirmResult', () => {
  it('maps ok confirmed with summary', () => {
    expect(
      mapConfirmResult(
        {
          kind: 'ok',
          status: 'confirmed',
          result: { outcome: 'added', summary: 'Added DEMO.' },
        },
        'confirm',
      ),
    ).toEqual({
      state: 'confirmed',
      text: 'Added DEMO.',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('maps ok confirmed with unknown outcome using summary', () => {
    expect(
      mapConfirmResult(
        {
          kind: 'ok',
          status: 'confirmed',
          result: { outcome: 'weird_outcome', summary: 'Did a thing.' },
        },
        'confirm',
      ),
    ).toEqual({
      state: 'confirmed',
      text: 'Did a thing.',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('maps ok confirmed with missing result to Confirmed (D3)', () => {
    expect(
      mapConfirmResult({ kind: 'ok', status: 'confirmed', result: null }, 'confirm'),
    ).toEqual({
      state: 'confirmed',
      text: 'Confirmed',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('maps ok cancelled without summary (D11)', () => {
    expect(
      mapConfirmResult({ kind: 'ok', status: 'cancelled', result: null }, 'cancel'),
    ).toEqual({
      state: 'cancelled',
      text: 'Cancelled',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('maps ok cancelled with summary (D11)', () => {
    expect(
      mapConfirmResult(
        {
          kind: 'ok',
          status: 'cancelled',
          result: { outcome: 'removed', summary: 'No longer pending.' },
        },
        'cancel',
      ),
    ).toEqual({
      state: 'cancelled',
      text: 'Cancelled. No longer pending.',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('maps unknown 200 status to failed (D3)', () => {
    expect(
      mapConfirmResult({ kind: 'ok', status: 'pending', result: null }, 'confirm'),
    ).toEqual({
      state: 'failed',
      text: "Couldn't complete this. Try again.",
      canRetry: true,
      needsSignIn: false,
    });
  });

  it('maps already_decided confirmed with result', () => {
    expect(
      mapConfirmResult(
        {
          kind: 'already_decided',
          decision: 'confirmed',
          result: { outcome: 'added', summary: 'Added DEMO.' },
        },
        'cancel',
      ),
    ).toEqual({
      state: 'confirmed',
      text: 'Added DEMO.',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('maps already_decided cancelled with null result', () => {
    expect(
      mapConfirmResult(
        { kind: 'already_decided', decision: 'cancelled', result: null },
        'confirm',
      ),
    ).toEqual({
      state: 'cancelled',
      text: 'Already cancelled',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('infers opposite decision when decision is missing (D2 bare)', () => {
    expect(
      mapConfirmResult({ kind: 'already_decided' }, 'confirm'),
    ).toEqual({
      state: 'cancelled',
      text: 'Already cancelled',
      canRetry: false,
      needsSignIn: false,
    });
    expect(
      mapConfirmResult({ kind: 'already_decided' }, 'cancel'),
    ).toEqual({
      state: 'confirmed',
      text: 'Already confirmed',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('infers opposite decision when decision is unknown (D2)', () => {
    expect(
      mapConfirmResult(
        { kind: 'already_decided', decision: 'weird' },
        'confirm',
      ),
    ).toEqual({
      state: 'cancelled',
      text: 'Already cancelled',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('maps expired', () => {
    expect(mapConfirmResult({ kind: 'expired' }, 'confirm')).toEqual({
      state: 'expired',
      text: 'Expired — ask again',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('maps unauthorized to pending + sign-in (D1)', () => {
    expect(mapConfirmResult({ kind: 'unauthorized' }, 'confirm')).toEqual({
      state: 'pending',
      text: 'Your session has expired.',
      canRetry: false,
      needsSignIn: true,
    });
  });

  it('maps not_found without Retry (D8)', () => {
    expect(mapConfirmResult({ kind: 'not_found' }, 'confirm')).toEqual({
      state: 'failed',
      text: 'This action is no longer available',
      canRetry: false,
      needsSignIn: false,
    });
  });

  it('maps failed with Retry', () => {
    expect(mapConfirmResult({ kind: 'failed', httpStatus: 500 }, 'confirm')).toEqual({
      state: 'failed',
      text: "Couldn't complete this. Try again.",
      canRetry: true,
      needsSignIn: false,
    });
  });
});

describe('formatCountdown', () => {
  it('formats edge values', () => {
    expect(formatCountdown(0)).toBe('0:00');
    expect(formatCountdown(-1000)).toBe('0:00');
    expect(formatCountdown(59_000)).toBe('0:59');
    expect(formatCountdown(60_000)).toBe('1:00');
    expect(formatCountdown(9 * 60_000 + 59_000)).toBe('9:59');
    expect(formatCountdown(3661_000)).toBe('1:01:01');
  });
});

describe('expiryAnnouncement', () => {
  it('fires once per threshold, not per tick', () => {
    expect(expiryAnnouncement(61_000, 60_000)).toBe('one_minute');
    expect(expiryAnnouncement(60_000, 59_000)).toBeNull();
    expect(expiryAnnouncement(59_000, 58_000)).toBeNull();
    expect(expiryAnnouncement(1000, 0)).toBe('expired');
    expect(expiryAnnouncement(0, -1000)).toBeNull();
  });
});

describe('parseExpiresAt / remainingMs / stateLabel', () => {
  it('returns null for unparseable expiresAt (D5)', () => {
    expect(parseExpiresAt('not-a-date')).toBeNull();
  });

  it('computes remaining ms', () => {
    expect(remainingMs(1000, 200)).toBe(800);
  });

  it('labels states', () => {
    expect(stateLabel('pending')).toBe('Pending');
    expect(stateLabel('confirming')).toBe('Confirming…');
    expect(stateLabel('confirmed')).toBe('Confirmed');
    expect(stateLabel('cancelled')).toBe('Cancelled');
    expect(stateLabel('expired')).toBe('Expired');
    expect(stateLabel('failed')).toBe('Failed');
  });
});
