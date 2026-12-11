/*
 * Starter templates for the public policy pages. The Super Admin edits them in
 * Admin → Policies; these are only the defaults and the "Restore template" text.
 *
 * Format (rendered by components/RichText.jsx, never as raw HTML):
 *   ## Heading   ### Sub-heading   - bullet   1. numbered   **bold**   blank line = new paragraph
 * Placeholders filled from Admin → Settings → Company:
 *   {{company}} {{email}} {{phone}} {{address}} {{website}} {{cancellationHours}} {{grievanceOfficer}}
 *
 * These are templates, not legal advice. Have a lawyer review them before launch.
 */

export const TERMS = `These Terms & Conditions ("Terms") govern your use of the {{company}} website and services at {{website}} ("Platform"), including browsing events and buying tickets. By creating an account or booking a ticket you agree to these Terms.

## 1. About us
The Platform is operated by {{company}}, {{address}}. We sell tickets on behalf of event organisers ("Organisers"). The Organiser is responsible for the event itself, including its content, timing, venue and safety.

## 2. Your account
- You log in with your Indian mobile number and a one-time password (OTP). Keep your phone and OTPs private.
- You must be at least 18 years old, or use the Platform under the supervision of a parent or guardian.
- The details you give us (name, email, mobile number) must be accurate. You are responsible for all bookings made from your account.

## 3. Booking tickets
- A booking is confirmed only after payment succeeds and you receive a booking ID and e-ticket.
- Prices are shown in Indian Rupees (INR) and include applicable taxes unless stated otherwise. A convenience fee is added at checkout and shown before you pay.
- Each booking is limited to the maximum number of tickets shown at checkout.
- Coupons have their own conditions, cannot be combined unless stated, and have no cash value.
- We may cancel bookings that we reasonably believe are fraudulent, automated or for resale.

## 4. Entry to events
- Show your e-ticket QR code (on your phone or printed) at the venue. Each QR code admits the holder once.
- Carry a valid government photo ID. Organisers and venues may refuse entry for age limits, dress code, prohibited items or behaviour.
- Event details such as line-ups, timings and seating may change. The Organiser decides these changes.

## 5. Cancellations and refunds
Cancellations and refunds follow our Refund & Cancellation Policy. In short: you can cancel up to {{cancellationHours}} hours before the event starts, and if an event is cancelled you get a full refund of the ticket price.

## 6. Resale and misuse
Tickets are for personal use. Reselling tickets at a premium, or using bots or scripts to book, is not allowed and may lead to cancellation without a refund.

## 7. Payments
Payments are processed by our payment partner (such as Razorpay). We do not store your full card details. If money is deducted but your booking fails, it is refunded automatically to the original payment method, usually within 5–7 working days.

## 8. Limitation of liability
To the extent permitted by law, our total liability for any booking is limited to the amount you paid for it. We are not liable for the acts of Organisers or venues, or for indirect losses such as travel or accommodation costs.

## 9. Changes to these Terms
We may update these Terms. The date at the top of this page shows when they last changed. Continuing to use the Platform means you accept the updated Terms.

## 10. Governing law and contact
These Terms are governed by the laws of India, and courts in Kochi, Kerala have jurisdiction. Questions? Email **{{email}}** or call **{{phone}}**.`;

export const PRIVACY = `This Privacy Policy explains how {{company}} ("we", "us") collects, uses and protects your personal data when you use {{website}}. We process personal data in line with the Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000.

## 1. Data we collect
- **Account data:** mobile number, name and email address.
- **Booking data:** events booked, ticket types, amounts paid, booking status and booking history.
- **Payment data:** payment status and a transaction reference from our payment partner. Card, UPI and bank details are handled by the payment partner, not stored by us.
- **Usage data:** pages visited, device and browser type, approximate location (city) and cookies needed for the site to work.

## 2. How we use your data
- To create your account and verify your mobile number by OTP.
- To process bookings, send e-tickets and booking updates by SMS, WhatsApp or email.
- To process refunds and resolve support requests.
- To prevent fraud and misuse, and to meet legal and tax obligations.
- To send event recommendations and offers, only if you agree. You can opt out at any time.

## 3. Sharing your data
- **Event organisers:** your name, contact details and ticket details for the events you book, so they can manage entry and contact you about changes.
- **Service providers:** payment processing, SMS/WhatsApp/email delivery and hosting, under contracts that protect your data.
- **Authorities:** when required by law.

We do not sell your personal data.

## 4. How long we keep it
We keep booking and payment records for as long as tax and accounting laws require (generally 8 years). Other account data is deleted or anonymised when you delete your account, unless the law requires us to keep it.

## 5. Your rights
You can ask to access, correct or erase your personal data, withdraw consent, or nominate someone to exercise your rights. Email **{{email}}** and we will respond within the time required by law.

## 6. Security
We use encryption in transit (HTTPS), access controls and trusted payment partners to protect your data. No system is completely secure, so please keep your OTPs private.

## 7. Children
If you are under 18, a parent or guardian must agree to this policy on your behalf.

## 8. Cookies
We use essential cookies and local storage to keep you logged in and remember your city. Analytics cookies, if any, are used only to improve the Platform.

## 9. Grievance officer
**{{grievanceOfficer}}**, {{company}}, {{address}}. Email: **{{email}}**, phone: **{{phone}}**.

## 10. Changes
We may update this policy. The date at the top of this page shows when it last changed.`;

export const REFUND = `This policy explains when you can cancel a booking on {{website}} and how refunds work.

## 1. Cancelling your booking
- You can cancel a confirmed booking from **My bookings** up to **{{cancellationHours}} hours** before the event starts.
- After that, bookings cannot be cancelled or refunded, unless the event is cancelled or rescheduled.
- Some events are marked non-refundable by the Organiser. This is shown on the event page before you book.

## 2. What is refunded
- When you cancel within the allowed time, the **ticket price** is refunded.
- The **convenience fee** is non-refundable.
- Discounts from coupons are deducted from the refund; the coupon itself is not restored.

## 3. Event cancelled or rescheduled
- **Cancelled:** you get a full refund of the ticket price, automatically, to your original payment method.
- **Rescheduled:** your ticket stays valid for the new date. If you can't attend, you can ask for a refund within 7 days of the announcement.

## 4. Refund timelines
Refunds are sent to your original payment method within 5–7 working days. UPI refunds are often faster. Your bank may take a few more days to show the credit.

## 5. Failed payments
If money was deducted but you did not get a booking ID, the amount is refunded automatically within 5–7 working days. You don't need to contact us.

## 6. Need help?
Email **{{email}}** or call **{{phone}}** with your booking ID.`;

export const LEGAL_DOCS = [
  { id: 'terms', path: '/terms', label: 'Terms & conditions', title: 'Terms & Conditions', template: TERMS },
  { id: 'privacy', path: '/privacy', label: 'Privacy policy', title: 'Privacy Policy', template: PRIVACY },
  { id: 'refund', path: '/refund-policy', label: 'Refund policy', title: 'Refund & Cancellation Policy', template: REFUND },
];
