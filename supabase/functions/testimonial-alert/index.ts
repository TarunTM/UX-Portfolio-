/**
 * Emails Tarun when a new testimonial is added. A database trigger on
 * public.testimonials calls this with the new row's id.
 *
 * The address is public, so it trusts nothing but the id: it reads the row
 * itself, and claims it through alerted_at, so each testimonial sends at most
 * one email however often this is called.
 *
 * Secrets (Supabase dashboard, Edge Functions, Secrets):
 *   RESEND_API_KEY  a Resend key with sending access
 *   ALERT_EMAIL     where alerts go; the address the Resend account uses
 */
import { createClient } from 'npm:@supabase/supabase-js@2';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const TABLE_URL = 'https://supabase.com/dashboard/project/wjhsavrmlzheuunioxcx/editor';

const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
const db = createClient(
  Deno.env.get('SUPABASE_URL')!,
  secretKeys.default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  { auth: { persistSession: false } },
);

const reply = (status: number, result: string) => Response.json({ result }, { status });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply(405, 'post only');
  const body = await req.json().catch(() => null);
  const id = body?.id;
  if (typeof id !== 'string' || !UUID.test(id)) return reply(400, 'bad id');

  const apiKey = Deno.env.get('RESEND_API_KEY')?.trim();
  const to = Deno.env.get('ALERT_EMAIL')?.trim();
  if (!apiKey || !to) return reply(503, 'not configured');

  const { data: row, error } = await db
    .from('testimonials')
    .update({ alerted_at: new Date().toISOString() })
    .eq('id', id)
    .is('alerted_at', null)
    .select('name, company, role, email, message')
    .maybeSingle();
  if (error) {
    console.error('could not claim the row:', error.message);
    return reply(500, 'database error');
  }
  if (!row) return reply(200, 'nothing to send');

  const job = [row.role, row.company].filter(Boolean).join(', ');
  const name = row.name.replace(/\s+/g, ' ').trim();
  let problem = '';
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Portfolio <onboarding@resend.dev>',
        to: [to],
        subject: `New testimonial from ${name}`,
        // Plain text, so nothing a visitor typed can run as HTML.
        text: [
          `${name}${job ? ` (${job})` : ''} wrote:`,
          '',
          row.message,
          '',
          `Their email: ${row.email}`,
          '',
          'It is live in your chat now, with a red name.',
          'Set its "status" to true to approve it (blue name), or false to hide it:',
          TABLE_URL,
        ].join('\n'),
      }),
    });
    if (!res.ok) problem = `${res.status} ${await res.text()}`;
  } catch (e) {
    problem = String(e);
  }
  if (problem) {
    console.error('Resend did not send:', problem);
    // Let go of the row, so the alert can be tried again.
    await db.from('testimonials').update({ alerted_at: null }).eq('id', id);
    return reply(502, 'email not sent');
  }
  return reply(200, 'sent');
});
