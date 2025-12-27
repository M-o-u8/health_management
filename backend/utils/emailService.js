const nodemailer = require('nodemailer');

// Create transporter (using Gmail for demo - in production use proper SMTP)
const createTransporter = () => {
  // For demo purposes, we'll use a mock transporter
  // In production, configure with actual Gmail API credentials
  if (process.env.EMAIL_SERVICE === 'gmail' && process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });
  }

  // Mock transporter for development
  return {
    sendMail: async (options) => {
      console.log('📧 Email would be sent:', {
        to: options.to,
        subject: options.subject,
        // Don't log full HTML
      });
      return { messageId: 'mock-message-id' };
    },
  };
};

const transporter = createTransporter();

// Send email
exports.sendEmail = async (options) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'HealthSphere <noreply@healthsphere.com>',
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || options.message,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully to', options.email);
  } catch (error) {
    console.error('❌ Error sending email:', error);
    throw error;
  }
};

// Send appointment confirmation email
exports.sendAppointmentConfirmation = async (appointment, user) => {
  const appointmentDate = new Date(appointment.date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Appointment Confirmed! 🎉</h1>
        </div>
        <div class="content">
          <p>Dear ${user.name},</p>
          <p>Your appointment has been confirmed successfully.</p>
          <p><strong>Date:</strong> ${appointmentDate}</p>
          <p><strong>Time:</strong> ${appointment.startTime} - ${appointment.endTime}</p>
          <p><strong>Status:</strong> ${appointment.status}</p>
          ${appointment.meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></p>` : ''}
          <p>Thank you for choosing HealthSphere!</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await exports.sendEmail({
    email: user.email,
    subject: 'Appointment Confirmation - HealthSphere',
    html,
  });
};

// Send payment receipt
exports.sendPaymentReceipt = async (payment, user) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .receipt { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Payment Receipt 💳</h1>
        </div>
        <div class="content">
          <p>Dear ${user.name},</p>
          <p>Thank you for your payment!</p>
          <div class="receipt">
            <p><strong>Transaction ID:</strong> ${payment.transactionId}</p>
            <p><strong>Amount:</strong> $${payment.amount}</p>
            <p><strong>Payment Method:</strong> ${payment.paymentMethod}</p>
            <p><strong>Date:</strong> ${new Date(payment.paymentDate).toLocaleString()}</p>
            ${payment.invoiceNumber ? `<p><strong>Invoice #:</strong> ${payment.invoiceNumber}</p>` : ''}
          </div>
          <p>This is your payment receipt. Please keep it for your records.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await exports.sendEmail({
    email: user.email,
    subject: `Payment Receipt - ${payment.transactionId}`,
    html,
  });
};

// Send ambulance confirmation
exports.sendAmbulanceConfirmation = async (request, user) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Ambulance Request Confirmed 🚑</h1>
        </div>
        <div class="content">
          <p>Dear ${user.name},</p>
          <p>Your ambulance request has been received and is being processed.</p>
          <p><strong>Pickup Address:</strong> ${request.pickupAddress}</p>
          <p><strong>Destination:</strong> ${request.destination}</p>
          <p><strong>Priority:</strong> ${request.priority}</p>
          <p><strong>Status:</strong> ${request.status}</p>
          ${request.estimatedArrivalTime ? `<p><strong>Estimated Arrival:</strong> ${new Date(request.estimatedArrivalTime).toLocaleString()}</p>` : ''}
          <p>We will keep you updated on the status of your request.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await exports.sendEmail({
    email: user.email,
    subject: 'Ambulance Request Confirmation - HealthSphere',
    html,
  });
};

