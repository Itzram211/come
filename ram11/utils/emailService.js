const nodemailer = require('nodemailer');

// Create transporter (using Gmail as example)
const transporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

exports.sendWelcomeEmail = async (user) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Welcome to SSSU-JU Connect!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #29ABE2;">Welcome to SSSU-JU Connect!</h2>
          <p>Dear ${user.firstName} ${user.lastName},</p>
          <p>Your account has been successfully created with the following details:</p>
          <ul>
            <li><strong>Student ID:</strong> ${user.studentId}</li>
            <li><strong>Name:</strong> ${user.firstName} ${user.lastName}</li>
            <li><strong>Category:</strong> ${user.category}</li>
          </ul>
          <p>You can now access all the features of our platform including:</p>
          <ul>
            <li>Community Forum</li>
            <li>Event Registration</li>
            <li>Resource Downloads</li>
            <li>News Updates</li>
          </ul>
          <p>Best regards,<br>SSSU-JU Connect Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Welcome email sent to:', user.email);
  } catch (error) {
    console.error('Error sending welcome email:', error);
  }
};

exports.sendEventRegistrationEmail = async (user, event) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: `Event Registration Confirmation: ${event.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #29ABE2;">Event Registration Confirmed!</h2>
          <p>Dear ${user.firstName} ${user.lastName},</p>
          <p>You have successfully registered for the following event:</p>
          <div style="background: #f5f5f5; padding: 15px; border-radius: 5px;">
            <h3>${event.title}</h3>
            <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${event.time}</p>
            <p><strong>Location:</strong> ${event.location}</p>
          </div>
          <p>We look forward to seeing you there!</p>
          <p>Best regards,<br>SSSU-JU Connect Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending event registration email:', error);
  }
};

exports.sendPasswordResetEmail = async (user, resetToken) => {
  try {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Password Reset Request - SSSU-JU Connect',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #29ABE2;">Password Reset Request</h2>
          <p>Dear ${user.firstName} ${user.lastName},</p>
          <p>You requested to reset your password. Click the link below to reset your password:</p>
          <p><a href="${resetUrl}" style="background: #29ABE2; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <p>Best regards,<br>SSSU-JU Connect Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending password reset email:', error);
  }
};