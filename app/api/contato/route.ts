import { handleContactRequest } from '@/lib/security/contact-request';
import { contactDependencies } from '@/lib/contact-server';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  return handleContactRequest(request, { siteUrl: process.env.SITE_URL, dependencies: contactDependencies });
}
