/*
# Create enquiries table

1. New Tables
- `enquiries`: stores contact-form submissions from the landing page.
  - `id` (uuid, primary key, auto-generated)
  - `full_name` (text, not null) - visitor's name
  - `email` (text, not null) - visitor's email address
  - `phone` (text, not null) - visitor's phone number
  - `subject` (text, not null) - enquiry subject
  - `message` (text, not null) - enquiry body
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `enquiries`.
- Grant INSERT to `anon` and `authenticated` only (visitors submit enquiries; nobody needs read access from the browser).
- INSERT-only policy scoped `TO anon, authenticated` so anyone can submit, but no one can list or read other visitors' enquiries.
- service_role retains admin access for any future back-office tooling.

3. Notes
- Single-tenant marketing site with no sign-in, hence anon-friendly policies.
- INSERT only: no SELECT/UPDATE/DELETE policies exist, so stored enquiries can never be read back through the browser.
*/

CREATE TABLE IF NOT EXISTS enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON enquiries TO anon, authenticated;
GRANT SELECT ON enquiries TO service_role;

DROP POLICY IF EXISTS "Anyone can submit an enquiry" ON enquiries;
CREATE POLICY "Anyone can submit an enquiry"
ON enquiries FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(full_name) BETWEEN 1 AND 120
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(phone) BETWEEN 5 AND 30
  AND length(subject) BETWEEN 1 AND 200
  AND length(message) BETWEEN 1 AND 5000
);
