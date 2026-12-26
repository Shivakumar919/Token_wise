import { rateLimit } from "express-rate-limit";

export const leadRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many lead submissions from this IP. Please try again in 15 minutes.",
  },
});

export const aiEndpointRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many AI requests from this IP. Please try again in an hour.",
  },
});
