/**
 * Testimonials live in the Supabase "Portfolio" project. New ones are saved
 * hidden; ticking `approved` in the Table Editor shows them in the site chat.
 *
 * The key below is the publishable one, made to be seen in the browser. The
 * database itself stops visitors from approving anything or reading emails.
 * Two plain requests, so the Supabase client library isn't needed.
 */
const ENDPOINT = 'https://wjhsavrmlzheuunioxcx.supabase.co/rest/v1/testimonials';
const API_KEY = 'sb_publishable_a9OOZJCpj28JPWO4ro-CUg_D4RR0cGg';

/** Matches the length limit in the database. */
export const MESSAGE_MAX = 200;

export interface Testimonial {
  id: string;
  name: string;
  company: string | null;
  role: string | null;
  message: string;
}

export interface NewTestimonial {
  name: string;
  company: string;
  role: string;
  email: string;
  message: string;
}

/** The latest approved testimonials, oldest first, as a chat reads. */
export async function fetchTestimonials(signal?: AbortSignal): Promise<Testimonial[]> {
  const query = 'select=id,name,company,role,message&approved=is.true&order=created_at.desc&limit=30';
  const res = await fetch(`${ENDPOINT}?${query}`, { headers: { apikey: API_KEY }, signal });
  if (!res.ok) throw new Error(`Testimonials failed to load (${res.status})`);
  return ((await res.json()) as Testimonial[]).reverse();
}

export async function submitTestimonial(entry: NewTestimonial): Promise<void> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { apikey: API_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({
      name: entry.name.trim(),
      company: entry.company.trim() || null,
      role: entry.role.trim() || null,
      email: entry.email.trim(),
      message: entry.message.trim(),
    }),
  });
  if (!res.ok) throw new Error(`Testimonial failed to send (${res.status})`);
}
