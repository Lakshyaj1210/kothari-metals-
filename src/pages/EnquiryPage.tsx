import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Loader2, Send } from 'lucide-react';
import { products, onRequestProducts } from '../data/products';
import { submitEnquiry } from '../services/enquiryService';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Button } from '../components/Button';

const enquirySchema = z.object({
  fullName: z.string().min(2, 'Please enter your full name'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email address'),
  companyName: z.string().optional(),
  product: z.string().min(1, 'Please select a product'),
  grade: z.string().optional(),
  quantity: z.string().optional(),
  unit: z.enum(['MT', 'kg']),
  deliveryLocation: z.string().optional(),
  requiredBy: z.string().optional(),
  comments: z.string().optional(),
  website: z.string().max(0).optional(), // honeypot
});

type EnquiryFormValues = z.infer<typeof enquirySchema>;

const allProductOptions = [
  ...products.map((p) => ({ slug: p.slug, name: p.name })),
  ...onRequestProducts.map((p) => ({
    slug: p.name.toLowerCase().replace(/\s+/g, '-'),
    name: `${p.name} (On Request)`,
  })),
];

export default function EnquiryPage() {
  const [searchParams] = useSearchParams();
  const preselectedSlug = searchParams.get('product') ?? '';
  const [submitted, setSubmitted] = useState<{ mode: 'endpoint' | 'mailto'; mailtoUrl?: string } | null>(
    null,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const matchedProduct = allProductOptions.find((p) => p.slug === preselectedSlug);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      product: matchedProduct ? matchedProduct.name : '',
      unit: 'MT',
      website: '',
    },
  });

  useEffect(() => {
    if (matchedProduct) {
      setValue('product', matchedProduct.name);
    }
  }, [matchedProduct, setValue]);

  const onSubmit = async (data: EnquiryFormValues) => {
    setErrorMsg(null);
    // Silently ignore if honeypot is filled
    if (data.website && data.website.length > 0) {
      setSubmitted({ mode: 'endpoint' });
      return;
    }

    try {
      const result = await submitEnquiry({
        type: 'enquiry',
        fullName: data.fullName,
        phone: data.phone,
        email: data.email,
        companyName: data.companyName,
        product: data.product,
        grade: data.grade,
        quantity: data.quantity,
        unit: data.unit,
        deliveryLocation: data.deliveryLocation,
        requiredBy: data.requiredBy,
        comments: data.comments || '',
      });
      setSubmitted(result);
    } catch {
      setErrorMsg('Unable to submit online right now. Please try again or email sales@kotharimetals.in.');
    }
  };

  return (
    <>
      <SeoHead
        title="Request a Quote"
        description="Submit a commercial enquiry for non-ferrous metals or ferro alloys from Kothari Metals Limited."
        path="/enquiry"
      />

      <Section variant="dark" className="!py-16 md:!py-20">
        <div className="rise-wrap">
          <span
            style={{ '--i': 0 } as React.CSSProperties}
            className="rise block text-xs font-bold uppercase tracking-widest text-amber-400"
          >
            Commercial Enquiry
          </span>
        </div>
        <div className="rise-wrap mt-3">
          <h1
            style={{ '--i': 1 } as React.CSSProperties}
            className="rise font-heading text-4xl font-bold text-white sm:text-5xl"
          >
            Request a Quote
          </h1>
        </div>
        <div className="rise-wrap mt-3">
          <p
            style={{ '--i': 2 } as React.CSSProperties}
            className="rise max-w-2xl text-base text-slate-300"
          >
            Specify your required metal, grade, tonnage, and delivery destination. Our sales team
            will respond promptly.
          </p>
        </div>
      </Section>

      <Section variant="light">
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-10">
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-8 text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h2 className="mt-4 font-heading text-2xl font-bold text-navy-900">
                Enquiry Ready
              </h2>
              {submitted.mode === 'endpoint' ? (
                <p className="mt-2 text-sm text-slate-600">
                  Thank you. Your enquiry has been submitted to our sales team.
                </p>
              ) : (
                <>
                  <p className="mt-2 text-sm text-slate-600">
                    Click below to open your pre-filled email to{' '}
                    <span className="font-semibold text-navy-900">sales@kotharimetals.in</span>.
                  </p>
                  {submitted.mailtoUrl && (
                    <div className="mt-6">
                      <Button href={submitted.mailtoUrl} variant="primary" size="lg">
                        Open Email Draft
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </>
              )}
              <div className="mt-6">
                <Button variant="ghost" onClick={() => setSubmitted(null)}>
                  Submit Another Enquiry
                </Button>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-semibold text-navy-900">
                    Full Name <span className="text-amber-600">*</span>
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    {...register('fullName')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    placeholder="Your name"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-navy-900">
                    Phone <span className="text-amber-600">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    {...register('phone')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    placeholder="+91 ..."
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-navy-900">
                    Email <span className="text-amber-600">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    {...register('email')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    placeholder="name@company.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="companyName" className="block text-sm font-semibold text-navy-900">
                    Company
                  </label>
                  <input
                    id="companyName"
                    type="text"
                    {...register('companyName')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    placeholder="Organization name"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="product" className="block text-sm font-semibold text-navy-900">
                    Product <span className="text-amber-600">*</span>
                  </label>
                  <select
                    id="product"
                    {...register('product')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                  >
                    <option value="">Select a product...</option>
                    {allProductOptions.map((opt) => (
                      <option key={opt.slug} value={opt.name}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                  {errors.product && (
                    <p className="mt-1 text-xs text-red-600">{errors.product.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="grade" className="block text-sm font-semibold text-navy-900">
                    Grade / Specification
                  </label>
                  <input
                    id="grade"
                    type="text"
                    {...register('grade')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    placeholder='e.g. 553, 4"x4", 75% Si'
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label htmlFor="quantity" className="block text-sm font-semibold text-navy-900">
                    Quantity
                  </label>
                  <div className="mt-1.5 flex">
                    <input
                      id="quantity"
                      type="number"
                      min="0"
                      step="any"
                      {...register('quantity')}
                      className="w-full rounded-l-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                      placeholder="e.g. 25"
                    />
                    <select
                      aria-label="Quantity unit"
                      {...register('unit')}
                      className="rounded-r-xl border border-l-0 border-slate-300 bg-surface-light px-3 py-2.5 text-sm font-semibold text-navy-900 focus:outline-none"
                    >
                      <option value="MT">MT</option>
                      <option value="kg">kg</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="deliveryLocation"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    Delivery Location
                  </label>
                  <input
                    id="deliveryLocation"
                    type="text"
                    {...register('deliveryLocation')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    placeholder="City / Plant location"
                  />
                </div>

                <div>
                  <label htmlFor="requiredBy" className="block text-sm font-semibold text-navy-900">
                    Required By
                  </label>
                  <input
                    id="requiredBy"
                    type="date"
                    {...register('requiredBy')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="comments" className="block text-sm font-semibold text-navy-900">
                  Comments / Packaging Notes
                </label>
                <textarea
                  id="comments"
                  rows={4}
                  {...register('comments')}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                  placeholder="Any additional requirements, preferred port/branch, or delivery schedule..."
                />
              </div>

              {errorMsg && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {errorMsg}
                </p>
              )}

              <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Enquiry
                    <Send className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          )}
        </div>
      </Section>
    </>
  );
}
