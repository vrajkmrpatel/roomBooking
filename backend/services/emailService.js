const { sendEmail, isEmailConfigured } = require('../utils/email');
const pool = require('../database/connection');

const formatDate = (date) => {
  const d = new Date(date);
  return d.toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// HTML Email Template
const createEmailTemplate = ({ title, content, statusColor = '#3b82f6' }) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, ${statusColor} 0%, ${adjustColor(statusColor, -20)} 100%); color: white; padding: 30px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px 20px; }
        .info-box { background: #f8f9fa; border-left: 4px solid ${statusColor}; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .info-row { margin: 10px 0; }
        .label { font-weight: bold; color: #555; }
        .value { color: #333; }
        .status-badge { display: inline-block; padding: 6px 12px; border-radius: 20px; font-weight: bold; font-size: 12px; text-transform: uppercase; background: ${statusColor}; color: white; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; }
        .button { display: inline-block; padding: 12px 24px; background: ${statusColor}; color: white; text-decoration: none; border-radius: 4px; margin: 15px 0; }
        @media only screen and (max-width: 600px) {
          .container { margin: 10px; }
          .content { padding: 20px 15px; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${title}</h1>
        </div>
        <div class="content">
          ${content}
        </div>
        <div class="footer">
          <p>Room Booking System</p>
          <p>This is an automated email. Please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Helper to adjust color brightness
const adjustColor = (color, percent) => {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
    (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
    (B < 255 ? B < 1 ? 0 : B : 255))
    .toString(16).slice(1);
};

// Get status color
const getStatusColor = (status) => {
  const colors = {
    pending: '#f59e0b',    // Orange
    approved: '#10b981',   // Green
    rejected: '#ef4444',   // Red
    cancelled: '#6b7280',  // Gray
  };
  return colors[status] || '#3b82f6'; // Default blue
};

// Send booking confirmation email
const sendBookingConfirmation = async ({ user, room, booking }) => {
  if (!isEmailConfigured || !user?.email) return;

  const statusColor = getStatusColor(booking.status);
  const title = '🎉 Booking Request Received';

  const content = `
    <p>Hi <strong>${user.username || 'there'}</strong>,</p>
    <p>Your booking request has been successfully received and is awaiting approval.</p>
    
    <div class="info-box">
      <div class="info-row">
        <span class="label">📍 Room:</span>
        <span class="value">${room.name}</span>
      </div>
      <div class="info-row">
        <span class="label">🏢 Location:</span>
        <span class="value">${room.location}</span>
      </div>
      <div class="info-row">
        <span class="label">👥 Capacity:</span>
        <span class="value">${room.capacity} people</span>
      </div>
      <div class="info-row">
        <span class="label">🏷️ Type:</span>
        <span class="value">${room.type}</span>
      </div>
      <div class="info-row">
        <span class="label">📅 Start Time:</span>
        <span class="value">${formatDate(booking.start_time)}</span>
      </div>
      <div class="info-row">
        <span class="label">⏰ End Time:</span>
        <span class="value">${formatDate(booking.end_time)}</span>
      </div>
      <div class="info-row">
        <span class="label">Status:</span>
        <span class="status-badge">${booking.status}</span>
      </div>
    </div>
    
    <p>We'll notify you once an administrator reviews your request.</p>
    <p>Thank you for using our room booking system!</p>
  `;

  const htmlBody = createEmailTemplate({ title, content, statusColor });

  await sendEmail({
    to: user.email,
    subject: `Booking Request: ${room.name}`,
    text: `Hi ${user.username},\n\nYour booking request for ${room.name} (${room.location}) has been received.\nTime: ${formatDate(booking.start_time)} to ${formatDate(booking.end_time)}\nStatus: ${booking.status}\n\nYou'll receive another email once it's reviewed.\n\n– Room Booking Team`,
    html: htmlBody,
  });
};

// Send booking status update email
const sendBookingStatusUpdate = async ({ user, room, booking }) => {
  if (!isEmailConfigured || !user?.email) return;

  const statusColor = getStatusColor(booking.status);
  const statusEmojis = {
    approved: '✅',
    rejected: '❌',
    cancelled: '🚫',
    pending: '⏳',
  };
  const emoji = statusEmojis[booking.status] || '📌';

  const title = `${emoji} Booking ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}`;

  let message = '';
  if (booking.status === 'approved') {
    message = '<p style="color: #10b981; font-weight: bold;">Great news! Your booking has been approved.</p>';
  } else if (booking.status === 'rejected') {
    message = '<p style="color: #ef4444;">Unfortunately, your booking request was not approved.</p><p>You can request a different time slot or contact an administrator for more information.</p>';
  } else if (booking.status === 'cancelled') {
    message = '<p style="color: #6b7280;">Your booking has been cancelled.</p><p>Feel free to book another time slot if you still need the room.</p>';
  }

  const content = `
    <p>Hi <strong>${user.username || 'there'}</strong>,</p>
    ${message}
    
    <div class="info-box">
      <div class="info-row">
        <span class="label">📍 Room:</span>
        <span class="value">${room.name}</span>
      </div>
      <div class="info-row">
        <span class="label">🏢 Location:</span>
        <span class="value">${room.location}</span>
      </div>
      <div class="info-row">
        <span class="label">📅 Start Time:</span>
        <span class="value">${formatDate(booking.start_time)}</span>
      </div>
      <div class="info-row">
        <span class="label">⏰ End Time:</span>
        <span class="value">${formatDate(booking.end_time)}</span>
      </div>
      <div class="info-row">
        <span class="label">Status:</span>
        <span class="status-badge">${booking.status}</span>
      </div>
    </div>
    
    ${booking.status === 'approved' ? '<p>See you there! 🎉</p>' : ''}
  `;

  const htmlBody = createEmailTemplate({ title, content, statusColor });

  await sendEmail({
    to: user.email,
    subject: `Booking ${booking.status}: ${room.name}`,
    text: `Hi ${user.username},\n\nThe booking for ${room.name} (${room.location}) has been ${booking.status}.\nTime: ${formatDate(booking.start_time)} to ${formatDate(booking.end_time)}\n\n${booking.status === 'approved' ? 'See you there!' : 'Feel free to request another time.'}\n\n– Room Booking Team`,
    html: htmlBody,
  });
};

// Send admin notification for new bookings
const sendAdminNotification = async ({ user, room, booking }) => {
  if (!isEmailConfigured) return;

  try {
    // Get all admin users
    const adminResult = await pool.query(
      'SELECT email, username FROM users WHERE role = $1',
      ['admin']
    );

    if (adminResult.rows.length === 0) return;

    const statusColor = '#3b82f6'; // Blue for admin notifications
    const title = '🔔 New Booking Request';

    const content = `
      <p>A new booking request requires your review.</p>
      
      <div class="info-box">
        <h3 style="margin-top: 0; color: #3b82f6;">Booking Details</h3>
        <div class="info-row">
          <span class="label">📍 Room:</span>
          <span class="value">${room.name}</span>
        </div>
        <div class="info-row">
          <span class="label">🏢 Location:</span>
          <span class="value">${room.location}</span>
        </div>
        <div class="info-row">
          <span class="label">👥 Capacity:</span>
          <span class="value">${room.capacity} people</span>
        </div>
        <div class="info-row">
          <span class="label">🏷️ Type:</span>
          <span class="value">${room.type}</span>
        </div>
        <div class="info-row">
          <span class="label">📅 Start Time:</span>
          <span class="value">${formatDate(booking.start_time)}</span>
        </div>
        <div class="info-row">
          <span class="label">⏰ End Time:</span>
          <span class="value">${formatDate(booking.end_time)}</span>
        </div>
      </div>
      
      <div class="info-box" style="border-left-color: #10b981;">
        <h3 style="margin-top: 0; color: #10b981;">Requested By</h3>
        <div class="info-row">
          <span class="label">👤 User:</span>
          <span class="value">${user.username}</span>
        </div>
        <div class="info-row">
          <span class="label">📧 Email:</span>
          <span class="value">${user.email}</span>
        </div>
      </div>
      
      <p>Please log in to the admin dashboard to approve or reject this request.</p>
    `;

    const htmlBody = createEmailTemplate({ title, content, statusColor });

    // Send to all admins
    for (const admin of adminResult.rows) {
      await sendEmail({
        to: admin.email,
        subject: `New Booking Request: ${room.name}`,
        text: `New booking request from ${user.username} (${user.email})\n\nRoom: ${room.name} (${room.location})\nTime: ${formatDate(booking.start_time)} to ${formatDate(booking.end_time)}\n\nPlease review and approve/reject.\n\n– Room Booking System`,
        html: htmlBody,
      });
    }
  } catch (error) {
    console.error('Error sending admin notification:', error.message);
  }
};

module.exports = {
  sendBookingConfirmation,
  sendBookingStatusUpdate,
  sendAdminNotification,
};

