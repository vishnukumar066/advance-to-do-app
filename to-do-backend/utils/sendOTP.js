import { sendEmail } from "./sendEmail.js";

export const sendOTP = async (email, otp) => {
  try {
    if (!email) {
      throw new Error("Invalid email or Email not found.");
    }

    const message = generateEmailTemplate(otp);
    console.log("Sending email to :", email);
    await sendEmail(email, "Account Verification", message);

    return {
      success: true,
      message: "Verification code sent. Please check your email.",
    };
  } catch (error) {
    console.log("Error while sending verification code: ", error);
    throw new Error("Error sending verification code. Please try again later.");
  }
};

function generateEmailTemplate(otp) {
  return `
        <div style="font-family: Arial, sans-serif; text-align: center; padding: 20px;">
            <h2 style="color: #333;">Verify Your Account</h2>
            <p style="color: #555;">Thank you for registering! Please use the following verification code to verify your account:</p>
            <div style="font-size: 24px; font-weight: bold; color: #007BFF; margin: 20px 0; border: 2px dashed #007BFF; display: inline-block; padding: 10px 20px; background-color: #f0f8ff;">
                ${otp}
            </div>
            <p style="color: #555;">This code will expire in 10 minutes.</p>
            <p style="color: #555;">If you did not request this verification, please ignore this email.</p>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
            <footer style="color: #999; font-size: 12px;">
                <p>&copy; 2024. All rights reserved.</p>
                <p>Please do not reply to this email. If you have any questions, contact our support team.</p>
            </footer>
        </div>
    `;
}
