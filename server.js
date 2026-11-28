const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const path = require('node:path');

const app = express();
const port = Number(process.env.PORT) || 3000;
const publicDirectory = path.join(__dirname, 'public');

app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '20kb' }));
app.use(express.static(publicDirectory, { extensions: ['html'], maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many enquiries from this connection. Please wait a few minutes or contact us by phone or WhatsApp.' }
});

const clean = (value) => typeof value === 'string' ? value.trim() : '';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/contact', contactLimiter, async (req, res) => {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email);
  const phone = clean(req.body?.phone);
  const service = clean(req.body?.service);
  const message = clean(req.body?.message);
  const honeypot = clean(req.body?.company);

  // Silently accept automated honeypot submissions without sending email.
  if (honeypot) return res.status(200).json({ message: 'Thanks for getting in touch.' });

  if (!name || name.length > 100) return res.status(400).json({ error: 'Please enter a valid name (up to 100 characters).' });
  if (!email || email.length > 254 || !emailPattern.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (phone.length > 30) return res.status(400).json({ error: 'Please check the phone number and try again.' });
  if (!service || service.length > 100) return res.status(400).json({ error: 'Please select the service you are interested in.' });
  if (!message || message.length > 3000) return res.status(400).json({ error: 'Please enter a message (up to 3,000 characters).' });

  const requiredConfig = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'CONTACT_TO', 'CONTACT_FROM'];
  const missingConfig = requiredConfig.filter((key) => !process.env[key]);
  if (missingConfig.length) {
    console.error(`Contact form is unavailable: missing configuration ${missingConfig.join(', ')}`);
    return res.status(503).json({ error: 'The enquiry form is temporarily unavailable. Please contact info@giztek.in or WhatsApp +91 81083 02603.' });
  }

  const smtpPort = Number(process.env.SMTP_PORT);
  if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
    console.error('Contact form is unavailable: SMTP_PORT must be a valid port number.');
    return res.status(503).json({ error: 'The enquiry form is temporarily unavailable. Please contact info@giztek.in or WhatsApp +91 81083 02603.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

    await transporter.sendMail({
      from: process.env.CONTACT_FROM,
      to: process.env.CONTACT_TO,
      replyTo: { name, address: email },
      subject: `Website enquiry: ${service}`,
      text: [
        'New enquiry from the GIZTEK website',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone || 'Not provided'}`,
        `Service: ${service}`,
        '',
        'Message:',
        message
      ].join('\n')
    });

    return res.status(200).json({ message: 'Thanks for getting in touch. Our team will be in touch soon.' });
  } catch (error) {
    console.error('Unable to deliver contact form email:', error.message);
    return res.status(502).json({ error: 'We could not deliver your enquiry right now. Please try again or contact us by WhatsApp or email.' });
  }
});

app.listen(port, () => {
  console.log(`GIZTEK website listening on port ${port}`);
});
