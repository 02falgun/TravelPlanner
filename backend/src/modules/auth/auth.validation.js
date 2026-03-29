const { z } = require("zod");

const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    username: z.string().min(3).max(30),
    password: z.string().min(6).max(100),
  }),
  params: z.object({}),
  query: z.object({}),
});

const loginSchema = z.object({
  body: z.object({
    username: z.string().min(3),
    password: z.string().min(6),
  }),
  params: z.object({}),
  query: z.object({}),
});

const otpRequestSchema = z.object({
  body: z.object({ email: z.string().email() }),
  params: z.object({}),
  query: z.object({}),
});

const otpVerifySchema = z.object({
  body: z.object({ email: z.string().email(), code: z.string().length(6) }),
  params: z.object({}),
  query: z.object({}),
});

const googleOAuthSchema = z.object({
  body: z.object({
    idToken: z.string().min(20),
  }),
  params: z.object({}),
  query: z.object({}),
});

module.exports = {
  registerSchema,
  loginSchema,
  otpRequestSchema,
  otpVerifySchema,
  googleOAuthSchema,
};
