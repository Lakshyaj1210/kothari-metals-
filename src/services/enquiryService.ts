import { company } from '../data/company';

export interface EnquiryPayload {
  type: 'enquiry' | 'contact';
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
}

export interface SubmissionResult {
  mode: 'endpoint' | 'mailto';
  mailtoUrl?: string;
}

export async function submitEnquiry(payload: EnquiryPayload): Promise<SubmissionResult> {
  const endpoint = import.meta.env.VITE_FORM_ENDPOINT as string | undefined;

  if (endpoint && endpoint.trim().length > 0) {
    const response = await fetch(endpoint.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        submittedAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error(`Submission failed with status ${response.status}`);
    }

    return { mode: 'endpoint' };
  }

  // Fallback to mailto: link when VITE_FORM_ENDPOINT is not configured
  const subject =
    payload.type === 'enquiry'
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

  const mailtoUrl = `mailto:${company.headOffice.salesEmail}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(lines.join('\n'))}`;

  return { mode: 'mailto', mailtoUrl };
}
