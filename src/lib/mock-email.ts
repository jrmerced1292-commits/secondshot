'use client';

type EmailTemplate =
  | 'application_received'
  | 'shooter_selected'
  | 'job_completed'
  | 'dispute_opened'
  | 'payment_released'
  | 'strike_issued';

const templateSubjects: Record<EmailTemplate, string> = {
  application_received: 'New Application Received',
  shooter_selected: "You've Been Selected for a Job!",
  job_completed: 'Job Marked as Complete',
  dispute_opened: 'A Dispute Has Been Filed',
  payment_released: 'Payment Released',
  strike_issued: 'Strike Notice',
};

export function sendEmail(to: string, template: EmailTemplate, data: Record<string, unknown>): void {
  console.log(`[SecondShot Email] To: ${to}`);
  console.log(`  Subject: ${templateSubjects[template]}`);
  console.log(`  Template: ${template}`);
  console.log(`  Data:`, data);
}
