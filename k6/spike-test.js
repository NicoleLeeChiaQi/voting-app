import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

export const options = {
  stages: [
    { duration: '10s', target: 500 }, // Spike to 500 users instantly
    { duration: '30s', target: 500 }, // Stay for a while
    { duration: '10s', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],   // <1% errors
    http_req_duration: ['p(95)<1000'], // 95% of requests <1s
  },
};

const BASE_URL = 'https://your-app.com'; // Change to your actual deployment
const emailPrefix = 'testuser+';
const trackId = 'gen-art-preu'; // change accordingly

// Example random email generator
function generateEmail(i) {
  return `${emailPrefix}${i}@example.com`;
}

export default function () {
  const userId = Math.floor(Math.random() * 1000000);
  const email = generateEmail(userId);
  const deviceId = `device-${userId}`;

  // 1. Simulate email verification (replace with actual endpoint)
  const verifyRes = http.post(`${BASE_URL}/api/send-verification-code`, JSON.stringify({
    email,
    deviceId,
  }), {
    headers: { 'Content-Type': 'application/json' },
  });

  check(verifyRes, {
    'email verification sent': (res) => res.status === 200,
  });

  // Simulate a short delay like user reading email and entering code
  sleep(1);

  // 2. Submit vote (assuming a dummy code and teamId, adjust for realism)
  const voteRes = http.post(`${BASE_URL}/api/vote`, JSON.stringify({
    email,
    code: '123456', // You may mock this or use actual verification logic in dev env
    teamId: 'deepsick',
    trackId,
    deviceId,
  }), {
    headers: { 'Content-Type': 'application/json' },
  });

  check(voteRes, {
    'vote submitted': (res) => res.status === 200,
  });

  // Optional: submit a second vote to hit the vote limit
  sleep(1);

  const secondVoteRes = http.post(`${BASE_URL}/api/vote`, JSON.stringify({
    email,
    code: '123456',
    teamId: 'deepsick',
    trackId,
    deviceId,
  }), {
    headers: { 'Content-Type': 'application/json' },
  });

  check(secondVoteRes, {
    'second vote accepted or rejected as expected': (res) =>
      res.status === 200 || res.status === 400,
  });

  sleep(1);
}
