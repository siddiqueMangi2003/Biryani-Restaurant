import test from 'node:test';
import assert from 'node:assert/strict';
import { demoReply, getMenu, recommendDish } from '../lib/restaurant-tools.js';

test('filters the menu by spice level', () => {
  assert.equal(getMenu({ spice: 'mild' })[0].name, 'Lucknowi Biryani (Awadhi Biryani)');
});

test('recommends Karachi Biryani for a spicy preference', () => {
  assert.match(recommendDish({ preference: 'I like hot and spicy food' }).name, /Karachi/);
});

test('demo mode does not claim a reservation is confirmed', () => {
  const reply = demoReply('Please book a table');
  assert.match(reply, /cannot confirm/i);
  assert.doesNotMatch(reply, /confirmed/i);
});
