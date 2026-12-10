import { z } from 'zod';

export const enquiryFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  phone: z.string().trim().min(7, 'Please enter a valid phone number').max(40),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  companyName: z.string().trim().max(160).optional(),
  product: z.string().trim().min(1, 'Please select a product').max(120),
  grade: z.string().trim().max(160).optional(),
  quantity: z.string().trim().max(40).optional(),
  unit: z.enum(['MT', 'kg']),
  deliveryLocation: z.string().trim().max(160).optional(),
  requiredBy: z.string().trim().max(40).optional(),
  comments: z.string().trim().max(4000).optional(),
  website: z.string().max(0, 'Invalid submission').optional(),
});

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;

export const contactFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name').max(120),
  phone: z.string().trim().min(7, 'Please enter a valid phone number').max(40),
  email: z.string().trim().email('Please enter a valid email').max(160),
  subject: z.string().trim().min(2, 'Please enter a subject').max(200),
  comments: z.string().trim().min(5, 'Please enter your message').max(4000),
  website: z.string().max(0, 'Invalid submission').optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const apiEnquirySchema = enquiryFormSchema.extend({
  formType: z.literal('enquiry'),
  ts: z.number().finite(),
  pageUrl: z.string().max(500).optional(),
});

export const apiContactSchema = contactFormSchema.extend({
  formType: z.literal('contact'),
  ts: z.number().finite(),
  pageUrl: z.string().max(500).optional(),
});

export const apiSubmissionSchema = z.discriminatedUnion('formType', [
  apiEnquirySchema,
  apiContactSchema,
]);

export type ApiSubmissionPayload = z.infer<typeof apiSubmissionSchema>;
