
import http from "k6/http";
import { check, sleep } from "k6";

// --------------------------------------------------
// CONFIGURATION
// --------------------------------------------------

const BASE_URL = (
  __ENV.BASE_URL ||
  "https://schoolmanagement-v78e.vercel.app/api/v1"
).replace(/\/+$/, "");

const FRONTEND_ORIGIN =
  __ENV.FRONTEND_ORIGIN ||
  "https://schoolsmanagement-theta.vercel.app";

// --------------------------------------------------
// LOAD PROFILE
// Start small. Increase gradually.
// --------------------------------------------------

export const options = {
  scenarios: {
    health_test: {
      executor: "ramping-vus",
      startVUs: 1,

      stages: [
        { duration: "10s", target: 2 },
        { duration: "20s", target: 5 },
        { duration: "10s", target: 0 },
      ],

      gracefulRampDown: "10s",
    },
  },

  // Initial performance targets.
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<1500"],
    checks: ["rate>0.99"],
  },
};

// --------------------------------------------------
// TEST EXECUTION
// --------------------------------------------------

export default function () {
  const response = http.get(
    `${BASE_URL}/health`,
    {
      headers: {
        Origin: FRONTEND_ORIGIN,
      },
      tags: {
        endpoint: "health",
      },
    },
  );

  check(response, {
    "API returns HTTP 200": (r) => r.status === 200,

    "API returns success true": (r) =>
      r.json("success") === true,

    "API returns the expected message": (r) =>
      r.json("message") === "School Platform API is running",

    "CORS allows the frontend origin": (r) =>
      r.headers["Access-Control-Allow-Origin"] === FRONTEND_ORIGIN,
  });

  sleep(1);
}
