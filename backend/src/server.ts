import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { connectDatabase, isDatabaseUnavailable } from "./config/db";
import inquiriesRouter from "./routes/inquiries";
import adminRouter from "./routes/admin";
import adminResourcesRouter from "./routes/adminResources";
import publicRouter from "./routes/public";
const app = express();
const port = Number(process.env.PORT || 5000);
// Hostinger sits behind a reverse proxy and forwards the visitor IP.
app.set("trust proxy", 1);
const allowedOrigin = (
  process.env.FRONTEND_ORIGIN ||
  (process.env.NODE_ENV === "production"
    ? "https://vistarcabs.com,https://www.vistarcabs.com"
    : "http://localhost:3000,http://127.0.0.1:3000")
)
  .split(",")
  .map((s) => s.trim());
const acceptedOrigins = [
  ...allowedOrigin,
  ...(process.env.NODE_ENV === "production"
    ? ["https://vistarcabs.com", "https://www.vistarcabs.com"]
    : []),
];
function canonicalOrigin(value: string) {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
    return `${url.protocol}//${hostname}${url.port ? `:${url.port}` : ""}`;
  } catch {
    return "";
  }
}
app.disable("x-powered-by");
app.use(helmet());
app.use((req, res, next) => {
  // Capture the full path before Express trims the mount point while a router
  // is handling the request. `req.path` can be only `/session` or `/media`
  // later in response listeners, which would make API diagnostics miss the
  // `/api/admin/` prefix.
  const requestPath = req.originalUrl.split("?")[0] || "/";
  const isAdminApi =
    requestPath === "/api/admin" || requestPath.startsWith("/api/admin/");
  const suppliedId = req.get("x-request-id") || "";
  const requestId = /^[a-zA-Z0-9-]{8,80}$/.test(suppliedId)
    ? suppliedId
    : randomUUID();
  res.locals.requestId = requestId;
  res.locals.requestPath = requestPath;
  res.setHeader("X-Request-ID", requestId);

  if (isAdminApi) {
    // Log request arrival separately from completion so a missing response
    // line can be distinguished from a request that never reached this app.
    console.info(
      `[api-admin-request] id=${requestId} method=${req.method} path=${requestPath}`,
    );
  }

  const sendJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    if (
      res.statusCode >= 400 &&
      body !== null &&
      typeof body === "object" &&
      !Array.isArray(body)
    ) {
      const errorBody = body as Record<string, unknown>;
      const code =
        typeof errorBody.code === "string"
          ? errorBody.code
          : res.statusCode === 400
            ? errorBody.errors
              ? "VALIDATION_ERROR"
              : "BAD_REQUEST"
            : res.statusCode === 401
              ? "UNAUTHENTICATED"
              : res.statusCode === 403
                ? "FORBIDDEN"
                : res.statusCode === 404
                  ? "NOT_FOUND"
                  : res.statusCode === 409
                    ? "CONFLICT"
                    : "REQUEST_FAILED";
      res.locals.errorCode = code;
      const submittedErrors = errorBody.errors;
      if (
        submittedErrors &&
        typeof submittedErrors === "object" &&
        !Array.isArray(submittedErrors)
      ) {
        res.locals.errorFields = Object.keys(submittedErrors)
          .filter((field) => /^[a-zA-Z0-9_.-]{1,80}$/.test(field))
          .join(",");
      }
      return sendJson({ ...errorBody, code, requestId });
    }
    return sendJson(body);
  }) as express.Response["json"];

  res.on("finish", () => {
    const contentType = String(res.getHeader("Content-Type") || "");
    const contentLength = res.getHeader("Content-Length");
    if (isAdminApi) {
      // Correlate browser-side empty-response reports with the API's actual
      // response before Hostinger or another proxy forwards it. Log metadata
      // only: never log cookies, query values, or response/request bodies.
      console.info(
        `[api-admin-response] id=${requestId} method=${req.method} path=${requestPath} status=${res.statusCode} contentType=${contentType || "none"} contentLength=${contentLength === undefined ? "unset" : String(contentLength)}`,
      );
    }
    if (
      requestPath.startsWith("/api/") &&
      req.method !== "HEAD" &&
      res.statusCode >= 200 &&
      res.statusCode < 300 &&
      res.statusCode !== 204 &&
      res.statusCode !== 205 &&
      /application\/json/i.test(contentType) &&
      (contentLength === undefined || Number(contentLength) === 0)
    ) {
      // Successful JSON API routes should always return a payload. This safe
      // metadata log helps distinguish an API response bug from an edge proxy
      // dropping a valid response body.
      console.error(
        `[api-empty-json] id=${requestId} method=${req.method} path=${requestPath} status=${res.statusCode}`,
      );
    }
    if (res.statusCode >= 400) {
      const code =
        typeof res.locals.errorCode === "string"
          ? res.locals.errorCode
          : res.statusCode === 400
            ? "BAD_REQUEST"
            : "REQUEST_FAILED";
      const fields =
        typeof res.locals.errorFields === "string" && res.locals.errorFields
          ? ` fields=${res.locals.errorFields}`
          : "";
      // Log only request metadata. Do not log headers, cookies, query values,
      // or the submitted form body.
      console.warn(
        `[api-error] id=${requestId} method=${req.method} path=${requestPath} status=${res.statusCode} code=${code}${fields}`,
      );
    }
  });
  next();
});
app.use(
  cors({
    origin(origin, callback) {
      const developmentLan =
        process.env.NODE_ENV !== "production" &&
        /^http:\/\/(localhost|127\.0\.0\.1|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2}):3000$/.test(
          origin || "",
        );
      if (
        !origin ||
        acceptedOrigins.includes(origin) ||
        acceptedOrigins.some(
          (allowed) => canonicalOrigin(allowed) === canonicalOrigin(origin),
        ) ||
        developmentLan
      )
        return callback(null, true);
      return callback(
        Object.assign(new Error("Origin not allowed by CORS"), { status: 403 }),
      );
    },
    credentials: true,
    exposedHeaders: ["X-Request-ID"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-ID"],
  }),
);
app.use(express.json({ limit: "200kb" }));
app.use("/api", (_req, res, next) => {
  // API responses include session and admin data; never serve them from an edge cache.
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("Surrogate-Control", "no-store");
  next();
});
app.use(
  "/api/",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    // Admin section changes can issue several authenticated requests at once.
    // Those routes have their own authentication and the login route has a
    // dedicated stricter limiter, so don't let normal admin use exhaust the
    // shared public API quota for an IP/network.
    skip: (req) => req.path.startsWith("/admin/"),
    limit: 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      ok: false,
      message:
        "Too many public API requests from this network. Please wait a few minutes and try again.",
    },
  }),
);
app.get("/api/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    ok: connected,
    service: "vistar-cabs-api",
    storage: connected ? "mongodb" : "database-unavailable",
    ...(connected ? { database: mongoose.connection.name } : {}),
    time: new Date().toISOString(),
  });
});
app.use("/api/inquiries", inquiriesRouter);
app.use("/api/admin", adminRouter);
app.use("/api/admin", adminResourcesRouter);
app.use("/api/public", publicRouter);
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    const errorType =
      err && typeof err === "object" && "type" in err
        ? String(err.type)
        : "";
    const unavailable = isDatabaseUnavailable(err);
    const malformedJson = errorType === "entity.parse.failed";
    const requestTooLarge = errorType === "entity.too.large";
    const status = unavailable
      ? 503
      : malformedJson
        ? 400
        : requestTooLarge
          ? 413
      : err &&
          typeof err === "object" &&
          "status" in err &&
          typeof err.status === "number" &&
          err.status >= 400 &&
          err.status < 500
        ? err.status
        : 500;
    const code = unavailable
      ? "SERVICE_UNAVAILABLE"
      : malformedJson
        ? "MALFORMED_JSON"
        : requestTooLarge
          ? "REQUEST_TOO_LARGE"
          : status === 403
            ? "ORIGIN_NOT_ALLOWED"
            : status === 400
              ? "BAD_REQUEST"
              : "INTERNAL_ERROR";
    const requestId = String(res.locals.requestId || "unknown");
    res.locals.errorCode = code;
    if (status >= 500) {
      const errorName =
        err && typeof err === "object" && "name" in err
          ? String(err.name)
          : "UnknownError";
      // Error objects from body parsers can contain the submitted body. Log
      // only a safe error class and correlation ID instead.
      console.error(
        `[api-error-detail] id=${requestId} name=${errorName} code=${code}`,
      );
    }
    res.status(status).json({
      ok: false,
      code,
      message: unavailable
        ? "Service data is temporarily unavailable while storage reconnects. Please retry shortly."
        : malformedJson
          ? "The request body is not valid JSON. Your form data has not been saved."
          : requestTooLarge
            ? "This request is too large to process. Your form data has not been saved."
        : status === 403
          ? "This website address is not allowed to access the API. Check FRONTEND_ORIGIN on the backend."
          : status === 400
            ? "The request could not be processed. Check the form fields and try again."
            : "Something went wrong. Please try again or contact Vistar Cabs directly.",
      requestId,
    });
  },
);
app.listen(port, "0.0.0.0", () => {
  console.log(`Vistar Cabs API listening on ${port}; checking MongoDB`);
});

async function connectDatabaseWithRetry() {
  let delayMs = 1_000;
  for (;;) {
    try {
      await connectDatabase();
      console.log("Vistar Cabs API storage is ready");
      return;
    } catch (error) {
      const name =
        error && typeof error === "object" && "name" in error
          ? String(error.name)
          : "UnknownError";
      const uri = process.env.MONGODB_URI;
      const detail =
        error instanceof Error ? error.message : "Unknown connection error.";
      const safeDetail = uri
        ? detail.split(uri).join("[MongoDB URI redacted]")
        : detail;
      console.error(
        `MongoDB connection failed (${name}): ${safeDetail.slice(0, 240)}; retrying in ${Math.round(delayMs / 1000)} seconds.`,
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      delayMs = Math.min(delayMs * 2, 30_000);
    }
  }
}

void connectDatabaseWithRetry();
