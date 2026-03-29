function generateOtp(length = 6) {
  const digits = "0123456789";
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += digits[Math.floor(Math.random() * digits.length)];
  }
  return code;
}

async function sendOtpEmail({ email, code }) {
  // Placeholder for production email integration (SendGrid/SES/Postmark).
  // Keeping this as console output for local development.
  // eslint-disable-next-line no-console
  console.log(`OTP for ${email}: ${code}`);
}

module.exports = { generateOtp, sendOtpEmail };
