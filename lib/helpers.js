import { check, sleep } from 'k6';
import { THINK_TIME } from '../config/config.js';

export function think() {
  sleep(THINK_TIME.min + Math.random() * (THINK_TIME.max - THINK_TIME.min));
}

export function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function jsonParams(tags = {}) {
  return {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    tags,
  };
}

export function checkStatus(response, status, name) {
  return check(response, {
    [`${name} returns ${status}`]: (r) => r.status === status,
  });
}