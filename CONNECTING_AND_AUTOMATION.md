# Connection And Automation Request

## Required connection

Create a Supabase project for **Sonu Motors CRM** and provide these values in `.env.local`:

- `SUPABASE_URL` (server-side only)
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only; never expose it in the browser)
- `SESSION_SECRET` (long random value used to sign admin sessions)
- `LEAD_INGEST_SECRET` (sent only by trusted lead sources in the `x-lead-ingest-key` header)
- `NEXT_PUBLIC_GOOGLE_REVIEW_URL`

Run `supabase/schema.sql` in the Supabase SQL editor. Enable email/password login for staff and create at least one owner account.

## Automation request

1. Capture leads from website, Justdial, WhatsApp, phone and manual entry.
2. Calculate priority when a lead is created or updated.
3. When the first WhatsApp reply is marked sent, schedule a three-hour reply check.
4. When the three-hour follow-up is marked sent, schedule a 24-hour final check.
5. Save every manually sent WhatsApp message in `message_logs`.
6. Generate a structured quotation message and record when it is sent.
7. On Booked, create one booking record and pre-trip reminder.
8. On Trip Completed, create a Google review task; do not send automatically.
9. Save completed customers as Previous Customers and store future-offer suggestions.
10. Run a scheduled reminder every 15 minutes for overdue follow-ups and every morning for next-day trips and payment balances.

## Plugin or service needed

- **Supabase**: database, authentication, row-level security, and Edge Functions.
- **Scheduler**: Supabase Cron/`pg_cron` or an external scheduler such as Make or n8n for timed reminders.
- **WhatsApp**: no API plugin is required for version one; the CRM uses `wa.me` click-to-chat with prefilled Hinglish messages.
- **Optional later**: WhatsApp Business Cloud API only after approved templates and customer consent are ready. Keep automatic sending disabled until then.
- **Google Business Profile**: only the public review link is needed; no Google plugin is required.

## Recommended production improvements

- Add owner, manager, sales, and driver roles instead of allowing every signed-in user full access.
- Add lead deduplication by normalized phone number.
- Add quote PDF generation and GST invoice fields.
- Add vehicle availability conflict checks before booking.
- Add audit-friendly payment entries instead of editing a single paid amount.
- Add daily database backups and error monitoring before real customer data is entered.
