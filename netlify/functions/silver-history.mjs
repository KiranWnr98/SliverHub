const API_KEY = process.env.METALCHARTS_API_KEY;

const CACHE_DURATION = 24 * 60 * 60 * 1000;
const RETAIL_ADJUSTMENT = 1.35736;

let cachedHistory = null;
let lastFetched = 0;

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

// SUPPORT ISO DATE, UNIX SECONDS AND MILLISECONDS
function parseTimestamp(value) {
  if (typeof value === "number") {
    return value < 1e12
      ? value * 1000
      : value;
  }

  if (
    typeof value === "string" &&
    /^\d+$/.test(value)
  ) {
    const number = Number(value);

    return number < 1e12
      ? number * 1000
      : number;
  }

  return Date.parse(value);
}

export const handler = async () => {
  try {
    if (!API_KEY) {
      throw new Error(
        "METALCHARTS_API_KEY is missing"
      );
    }

    const now = Date.now();

    // RETURN CACHED HISTORY
    if (
      cachedHistory &&
      now - lastFetched < CACHE_DURATION
    ) {
      return {
        statusCode: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
        body: JSON.stringify(cachedHistory),
      };
    }

    const today = new Date();
    const startDate = new Date(today);

    startDate.setUTCDate(
      startDate.getUTCDate() - 14
    );

    const params = new URLSearchParams({
      start: formatDate(startDate),
      end: formatDate(today),
      interval: "1d",
      currency: "INR",
      unit: "kg",
    });

    const url =
      `https://api.metalcharts.org/v1/history/XAG?${params}`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      const details = await response.text();

      console.error(
        "MetalCharts history API:",
        response.status,
        details
      );

      throw new Error(
        `MetalCharts API error ${response.status}: ${details}`
      );
    }

    const result = await response.json();

    if (!Array.isArray(result.data)) {
      throw new Error(
        "Invalid history response: data array missing"
      );
    }

    // VALIDATE AND FORMAT HISTORICAL PRICES
    const history = result.data
      .map((item) => {
        const timestamp = parseTimestamp(
          item.timestamp
        );

        const closePrice = Number(
          item.close ?? item.price
        );

        if (
          !Number.isFinite(timestamp) ||
          !Number.isFinite(closePrice) ||
          closePrice <= 0
        ) {
          return null;
        }

        const date = new Date(timestamp);

        if (Number.isNaN(date.getTime())) {
          return null;
        }

        return {
          date: formatDate(date),
          timestamp: date.toISOString(),
          price:
            closePrice * RETAIL_ADJUSTMENT,
        };
      })
      .filter((item) => item !== null)
      .sort(
        (a, b) =>
          Date.parse(a.timestamp) -
          Date.parse(b.timestamp)
      )
      .slice(-5);

    if (history.length === 0) {
      throw new Error(
        "No valid historical silver prices found"
      );
    }

    cachedHistory = {
      currency: "INR",
      unit: "kg",
      purity: 999,
      data: history,
      count: history.length,
      stale: false,
    };

    lastFetched = Date.now();

    console.log(
      "Silver 999 historical data updated:",
      history
    );

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
      body: JSON.stringify(cachedHistory),
    };

  } catch (error) {
    console.error(
      "Silver history error:",
      error.message
    );

    // RETURN LAST AVAILABLE HISTORY
    if (cachedHistory) {
      return {
        statusCode: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
        body: JSON.stringify({
          ...cachedHistory,
          stale: true,
        }),
      };
    }

    return {
      statusCode: 503,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
      body: JSON.stringify({
        error: "Historical silver prices unavailable",
        details: error.message,
      }),
    };
  }
};