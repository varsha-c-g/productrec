import nodemailer from "nodemailer";

/**
 * Sends a real email with the OTP code.
 * 
 * IMPORTANT: To use your own Gmail, add these to your .env:
 * EMAIL_SERVER_USER=your-email@gmail.com
 * EMAIL_SERVER_PASSWORD=your-app-password
 */
export async function sendEmailOTP(to: string, token: string) {
  // Create a transporter
  const transporter = nodemailer.createTransport({
    service: "gmail", // You can change this to 'outlook', 'sendgrid', etc.
    auth: {
      user: process.env.EMAIL_SERVER_USER || "your-email-here", // Fallback for setup
      pass: process.env.EMAIL_SERVER_PASSWORD || "your-app-password-here",
    },
  });

  const mailOptions = {
    from: `"ElectroStore Security" <${process.env.EMAIL_SERVER_USER}>`,
    to: to,
    subject: "Your ElectroStore Verification Code",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #1a202c; text-align: center;">Identity Verification</h2>
        <p style="color: #4a5568; line-height: 1.6;">Hello,</p>
        <p style="color: #4a5568; line-height: 1.6;">To complete your sign-in to ElectroStore, please use the following 6-digit verification code:</p>
        
        <div style="background: #f7fafc; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #3182ce;">${token}</span>
        </div>
        
        <p style="color: #718096; font-size: 14px;">This code will expire in 10 minutes. If you did not request this code, please ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="color: #a0aec0; font-size: 12px; text-align: center;">&copy; 2026 ElectroStore AI Platform</p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("-----------------------------------------");
    console.log(`[AUTH SERVICE] OTP for ${to}: ${token}`);
    console.log("-----------------------------------------");
    return true;
  } catch (error) {
    console.log("-----------------------------------------");
    console.log(`[FALLBACK] OTP for ${to}: ${token}`);
    console.log("-----------------------------------------");
    return false;
  }
}
