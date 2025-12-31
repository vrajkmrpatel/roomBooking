# Email Configuration Guide

This guide will help you configure email notifications for the Room Booking Application.

## Overview

The application sends three types of emails:

1. **Booking Confirmation** - Sent to users when they create a new booking
2. **Status Update** - Sent to users when booking status changes (approved/rejected/cancelled)
3. **Admin Notification** - Sent to all admins when a new booking is created

All emails feature:
- Professional HTML templates with responsive design
- Color-coded status badges (🟠 Pending, 🟢 Approved, 🔴 Rejected, ⚫ Cancelled)
- Mobile-friendly layout
- Plain text fallback for email clients that don't support HTML

---

## Quick Setup

### Option 1: Gmail (Recommended for Testing)

1. **Enable 2-Factor Authentication** on your Google account (if not already enabled)

2. **Create an App Password:**
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - Under "Signing in to Google", select "App passwords"
   - Generate a new app password for "Mail"
   - Copy the 16-character password

3. **Update `.env` file** in the backend directory:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your.email@gmail.com
   SMTP_PASS=xxxx xxxx xxxx xxxx  # Your 16-character app password
   SMTP_FROM=Room Booking <your.email@gmail.com>
   ```

4. **Restart the backend server**

---

### Option 2: Ethereal (Testing Only - No Setup Required)

Ethereal provides a fake SMTP service for testing. Emails won't actually be sent, but you can view them in a web interface.

The application automatically uses Ethereal if SMTP is not configured. Check your console for the preview URL when emails are "sent".

---

### Option 3: SendGrid (Production)

SendGrid offers 100 free emails per day.

1. **Sign up** at [SendGrid](https://sendgrid.com/)

2. **Create an API Key:**
   - Go to Settings > API Keys
   - Create a new API key with "Mail Send" permissions
   - Copy the API key

3. **Update `.env` file:**
   ```env
   SMTP_HOST=smtp.sendgrid.net
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=apikey
   SMTP_PASS=SG.your_sendgrid_api_key_here
   SMTP_FROM=Room Booking <noreply@yourdomain.com>
   ```

---

## Testing Your Configuration

### 1. Verify SMTP Connection

Check your backend console when the server starts. You should see:
```
Server is running on port 5000
```

If SMTP is not configured, you'll see:
```
SMTP settings are not fully configured. Email notifications are disabled.
```

### 2. Test Booking Confirmation Email

Create a new booking:

```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "room_id": 1,
    "start_time": "2025-11-25T10:00:00",
    "end_time": "2025-11-25T12:00:00"
  }'
```

**Expected Results:**
- User receives booking confirmation email with orange "PENDING" badge
- All admins receive notification email about the new booking

### 3. Test Status Update Email

Approve the booking as admin:

```bash
curl -X PUT http://localhost:5000/api/bookings/BOOKING_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -d '{"status": "approved"}'
```

**Expected Results:**
- User receives approval email with green "APPROVED" badge

### 4. Test Cancellation Email

Cancel a booking:

```bash
curl -X PUT http://localhost:5000/api/bookings/BOOKING_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer USER_JWT_TOKEN"
```

**Expected Results:**
- User receives cancellation email with gray "CANCELLED" badge

---

## Email Templates Preview

### Booking Confirmation
![Booking confirmation email with pending status](example-confirmation.png)

**Subject:** Booking Request: CEP 110  
**Features:**
- 🎉 Welcome message
- 📍 Room details (name, location, capacity, type)
- 📅 Time slot information
- 🟠 PENDING status badge

---

### Booking Approved
![Booking approved email](example-approved.png)

**Subject:** Booking approved: CEP 110  
**Features:**
- ✅ Success message
- 🟢 APPROVED status badge
- Confirmation of booking details

---

### Admin Notification
![Admin notification email](example-admin.png)

**Subject:** New Booking Request: CEP 110  
**Features:**
- 🔔 Alert header
- 📊 Complete booking details
- 👤 User information (name and email)
- Call to action for review

---

## Troubleshooting

### Emails Not Sending

1. **Check environment variables:**
   ```bash
   cd backend
   cat .env | grep SMTP
   ```

2. **Verify SMTP credentials** - Try logging in manually to your email provider

3. **Check firewall/network** - Ensure port 587 or 465 is not blocked

4. **Review server logs** - Look for email-related errors in the console

### Gmail-Specific Issues

**Error: "Invalid login"**
- Make sure 2FA is enabled
- Regenerate app password
- Don't use your regular Gmail password

**Error: "Less secure app access"**
- Use App Passwords instead of enabling less secure apps
- App Passwords are more secure and recommended

### Emails Going to Spam

1. **Set proper FROM address** - Use a domain you own if possible
2. **Use SendGrid or similar** - Professional SMTP providers have better deliverability
3. **Add SPF/DKIM records** - If using a custom domain

---

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `SMTP_HOST` | SMTP server hostname | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP server port | `587` (TLS) or `465` (SSL) |
| `SMTP_SECURE` | Use SSL/TLS | `false` for port 587, `true` for 465 |
| `SMTP_USER` | SMTP username/email | `your.email@gmail.com` |
| `SMTP_PASS` | SMTP password/token | App password or API key |
| `SMTP_FROM` | Sender name and email | `Room Booking <noreply@example.com>` |

---

## Production Recommendations

For production environments:

1. **Use a dedicated email service** (SendGrid, Mailgun, AWS SES)
2. **Set up SPF and DKIM records** for your domain
3. **Monitor email delivery rates** and bounce/complaint rates
4. **Implement email queuing** for high-volume scenarios
5. **Add unsubscribe functionality** if sending frequent emails
6. **Keep logs** of all sent emails for debugging

---

## Next Steps

1. Configure your preferred SMTP provider
2. Test all three email types
3. Customize email templates if needed (edit `backend/services/emailService.js`)
4. Set up admin users to receive notifications
5. Monitor email delivery in production

## Additional Resources

- [Nodemailer Documentation](https://nodemailer.com/)
- [Gmail App Passwords Guide](https://support.google.com/accounts/answer/185833)
- [SendGrid Getting Started](https://docs.sendgrid.com/for-developers/sending-email/getting-started-smtp)
