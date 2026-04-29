const transporter = require('../config/mailer');

const FROM = process.env.EMAIL_FROM || 'Sentinel <no-reply@sentinel.edu>';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@sentinel.edu';

async function sendSubmissionConfirmation(to, report) {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: `[Sentinel] Report #${report.id.slice(0, 8)} received`,
    html: `
      <h2>Your safety report was received</h2>
      <p><strong>Category:</strong> ${report.category}</p>
      <p><strong>Location:</strong> ${report.location}</p>
      <p><strong>Status:</strong> Submitted</p>
      <p>We'll notify you as your report is reviewed. Thank you for helping keep campus safe.</p>
    `,
  });
}

async function sendStatusUpdate(to, report) {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: `[Sentinel] Report #${report.id.slice(0, 8)} updated`,
    html: `
      <h2>Your report status has changed</h2>
      <p><strong>Category:</strong> ${report.category}</p>
      <p><strong>New Status:</strong> ${report.status}</p>
      ${report.admin_note ? `<p><strong>Note from admin:</strong> ${report.admin_note}</p>` : ''}
    `,
  });
}

async function notifyAdminNewReport(report) {
  await transporter.sendMail({
    from: FROM,
    to: ADMIN_EMAIL,
    subject: `[Sentinel] New report — ${report.category}`,
    html: `
      <h2>New safety report submitted</h2>
      <p><strong>Category:</strong> ${report.category}</p>
      <p><strong>Location:</strong> ${report.location}</p>
      <p><strong>Description:</strong> ${report.description}</p>
      <p>Log in to the admin dashboard to review and assign.</p>
    `,
  });
}

// Fire-and-forget wrapper — never block the HTTP response
function sendAsync(fn) {
  fn().catch((err) => console.error('Email error:', err));
}

module.exports = {
  sendSubmissionConfirmation: (to, r) => sendAsync(() => sendSubmissionConfirmation(to, r)),
  sendStatusUpdate: (to, r) => sendAsync(() => sendStatusUpdate(to, r)),
  notifyAdminNewReport: (r) => sendAsync(() => notifyAdminNewReport(r)),
};
