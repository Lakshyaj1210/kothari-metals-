import { company } from '../data/company';
export type { ApiSubmissionPayload } from '../../api/_lib/enquirySchema';

export interface EnquiryPayload {
  formType: 'enquiry' | 'contact';
  fullName: string;
  phone: string;
  email: string;
  companyName?: string;
  product?: string;
  grade?: string;
  quantity?: string;
  unit?: 'MT' | 'kg';
  deliveryLocation?: string;
  requiredBy?: string;
  subject?: string;
  comments: string;
  website?: string;
  ts: number;
  pageUrl?: string;
}

export interface SubmissionResult {
  mode: 'endpoint' | 'mailto';
  mailtoUrl?: string;
  message?: string;
}

let devFallbackLogged = false;

export function buildMailtoUrl(payload: EnquiryPayload): string {
  const subject =
    payload.formType === 'enquiry'
      ? `Product Enquiry${payload.product ? `: ${payload.product}` : ''} — ${payload.companyName || payload.fullName}`
      : `Website Contact${payload.subject ? `: ${payload.subject}` : ''} — ${payload.fullName}`;

  const lines = [
    `Name: ${payload.fullName}`,
    `Phone: ${payload.phone}`,
    `Email: ${payload.email}`,
    payload.companyName ? `Company: ${payload.companyName}` : null,
    payload.product ? `Product: ${payload.product}` : null,
    payload.grade ? `Grade / Specification: ${payload.grade}` : null,
    payload.quantity ? `Quantity: ${payload.quantity} ${payload.unit || 'MT'}` : null,
    payload.deliveryLocation ? `Delivery Location: ${payload.deliveryLocation}` : null,
    payload.requiredBy ? `Required By: ${payload.requiredBy}` : null,
    '',
    'Message / Comments:',
    payload.comments,
  ].filter((l) => l !== null);

  return `mailto:${company.headOffice.salesEmail}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(lines.join('\n'))}`;
}

export class EnquiryDeliveryError extends Error {
  readonly code: string;
  readonly mailtoUrl: string;

  constructor(code: string, mailtoUrl: string) {
    super('Unable to submit online.');
    this.code = code;
    this.mailtoUrl = mailtoUrl;
  }
}

export async function submitEnquiry(payload: EnquiryPayload): Promise<SubmissionResult> {
  const customEndpoint = import.meta.env.VITE_FORM_ENDPOINT as string | undefined;
  const endpoint =
    customEndpoint && customEndpoint.trim().length > 0 ? customEndpoint.trim() : '/api/enquiry';
  const mailtoUrl = buildMailtoUrl(payload);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        pageUrl:
          payload.pageUrl || (typeof window !== 'undefined' ? window.location.href : undefined),
      }),
    });

    // In `vite dev`, `/api/*` is not served unless running `vercel dev`.
    if (response.status === 404 && import.meta.env.DEV && endpoint === '/api/enquiry') {
      if (!devFallbackLogged) {
        devFallbackLogged = true;
        console.info(
          '[enquiryService] /api/enquiry is unavailable in `vite dev` (404); falling back to mailto draft.',
        );
      }
      return { mode: 'mailto', mailtoUrl };
    }

    let body: { ok?: boolean; code?: string; message?: string } | null = null;
    try {
      body = (await response.json()) as { ok?: boolean; code?: string; message?: string };
    } catch {
      body = null;
    }

    if (!response.ok || body?.ok === false) {
      throw new EnquiryDeliveryError(body?.code || `http_${response.status}`, mailtoUrl);
    }

    return {
      mode: 'endpoint',
      mailtoUrl,
      message: body?.message,
    };
  } catch (err) {
    if (err instanceof EnquiryDeliveryError) {
      throw err;
    }
    throw new EnquiryDeliveryError('network_error', mailtoUrl);
  }
}
