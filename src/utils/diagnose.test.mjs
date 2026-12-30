import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnoseFailure } from './stellarRpc.js';

test('NOT_FOUND is not reported as a success', () => {
  const d = diagnoseFailure({ rpcResult: { status: 'NOT_FOUND', latestLedger: 999 }, horizonResult: null }, []);
  assert.equal(d.outcome, 'NOT_FOUND');
  assert.equal(d.isFailed, false);
  assert.equal(d.ledger, null);
});

test('an RPC error with no result is UNKNOWN, not a success', () => {
  const d = diagnoseFailure({ rpcResult: null, horizonResult: null, rpcError: 'HTTP 429' }, []);
  assert.equal(d.outcome, 'UNKNOWN');
  assert.equal(d.isFailed, false);
});

test('SUCCESS is reported only when the network says so, with the transaction ledger', () => {
  const d = diagnoseFailure({ rpcResult: { status: 'SUCCESS', ledger: 123, latestLedger: 999 }, horizonResult: null }, []);
  assert.equal(d.outcome, 'SUCCESS');
  assert.equal(d.ledger, 123);
});

test('Horizon result is used when the RPC no longer holds the transaction', () => {
  const ok = diagnoseFailure({ rpcResult: { status: 'NOT_FOUND', latestLedger: 999 }, horizonResult: { successful: true, ledger: 50 } }, []);
  assert.equal(ok.outcome, 'SUCCESS');
  assert.equal(ok.ledger, 50);
  const bad = diagnoseFailure({ rpcResult: { status: 'NOT_FOUND' }, horizonResult: { successful: false, ledger: 51 } }, []);
  assert.equal(bad.outcome, 'FAILED');
  assert.equal(bad.isFailed, true);
});

test('FAILED stays FAILED', () => {
  const d = diagnoseFailure({ rpcResult: { status: 'FAILED', ledger: 7 }, horizonResult: null }, []);
  assert.equal(d.outcome, 'FAILED');
  assert.equal(d.isFailed, true);
});
