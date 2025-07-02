import http from 'k6/http';
import { check } from 'k6';

const BASE_URL = 'https://voting-app-mocha-one.vercel.app';
const teamData = JSON.parse(open('./team-ids.json'));

export const options = {
  vus: 10,
  iterations: 100, // Exactly 6000 votes
  thresholds: {
    http_req_failed: ['rate<0.01'], // Less than 1% requests should fail
    http_req_duration: ['p(95)<1000'], // 95% of requests under 1s
  },
};

function generateUser(seed) {
  return {
    email: `testuser+${seed}@example.com`,
  };
}

export default function () {
  const uid = Math.floor(Math.random() * 1_000_000);
  const { email } = generateUser(uid);

  // Pick a random team from the list
  const team = teamData[Math.floor(Math.random() * teamData.length)];

  const payload = JSON.stringify({
    email,
    teamId: team.teamId,
  });

  const headers = {
    'Content-Type': 'application/json',
  };

  const res = http.post(`${BASE_URL}/api/vote`, payload, { headers });

  check(res, {
    'vote submitted': (r) => r.status === 200 || r.status === 400,
  });
}
