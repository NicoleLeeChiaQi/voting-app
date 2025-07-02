import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 500,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1000'],
  },
};

const BASE_URL = 'https://voting-app-mocha-one.vercel.app';
const trackId = 'gen-art-preu';
const teamId = 'deepsick';

function generateUser(seed) {
  return {
    email: `testuser+${seed}@example.com`,
    deviceId: `device-${seed}`,
  };
}

export default function () {
  const uid = Math.floor(Math.random() * 1_000_000);
  const { email, deviceId } = generateUser(uid);

  for (let i = 0; i < 3; i++) {
    const verifyRes = http.post(`${BASE_URL}/api/send-verification-code`, JSON.stringify({
      email,
      deviceId,
    }), {
      headers: { 'Content-Type': 'application/json' },
    });

    check(verifyRes, {
      'verification sent': (res) => res.status === 200,
    });

    sleep(0.5);

    const voteRes = http.post(`${BASE_URL}/api/vote`, JSON.stringify({
      email,
      code: '123456',
      teamId,
      trackId,
      deviceId,
    }), {
      headers: { 'Content-Type': 'application/json' },
    });

    check(voteRes, {
      'vote response': (res) =>
        res.status === 200 || res.status === 400,
    });

    sleep(0.5);
  }
}
