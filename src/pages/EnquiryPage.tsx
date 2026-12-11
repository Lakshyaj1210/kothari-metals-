import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Loader2, Mail, Phone, Send } from 'lucide-react';
import { company } from '../data/company';
import { products, onRequestProducts } from '../data/products';
import { enquiryFormSchema, type EnquiryFormValues } from '../../api/_lib/enquirySchema';
import { parsePhones } from '../lib/phone';
import { EnquiryDeliveryError, submitEnquiry } from '../services/enquiryService';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Button } from '../components/Button';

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
  const renderTimeRef = useRef<number>(Date.now());
  const submittingRef = useRef(false);

  const [submitted, setSubmitted] = useState<{ mode: 'endpoint' | 'mailto'; mailtoUrl?: string } | null>(
    null,
  );
  const [errorFallback, setErrorFallback] = useState<{ mailtoUrl: string; code: string } | null>(
    null,
  );

  const matchedProduct = allProductOptions.find((p) => p.slug === preselectedSlug);
  const primaryPhone = parsePhones(company.headOffice.phones[0] ?? '')[0];

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    shouldFocusError: true,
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

  const resetFormState = () => {
    renderTimeRef.current = Date.now();
    reset({
      fullName: '',
      phone: '',
      email: '',
      companyName: '',
      product: matchedProduct ? matchedProduct.name : '',
      grade: '',
      quantity: '',
      unit: 'MT',
      deliveryLocation: '',
      requiredBy: '',
      comments: '',
      website: '',
    });
  };

  const onSubmit = async (data: EnquiryFormValues) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setErrorFallback(null);
    try {
      if (data.website && data.website.length > 0) {
        setSubmitted({ mode: 'endpoint' });
        return;
      }

      const result = await submitEnquiry({
        formType: 'enquiry',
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
        website: data.website || '',
        ts: renderTimeRef.current,
      });
      resetFormState();
      setSubmitted(result);
    } catch (err) {
      if (err instanceof EnquiryDeliveryError) {
        setErrorFallback({ mailtoUrl: err.mailtoUrl, code: err.code });
      } else {
        setErrorFallback({
          mailtoUrl: `mailto:${company.headOffice.salesEmail}`,
          code: 'unknown_error',
        });
      }
    } finally {
      submittingRef.current = false;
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
            will respond shortly.
          </p>
        </div>
      </Section>

      <Section variant="light">
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-10">
          <div role="status" aria-live="polite" className="sr-only">
            {isSubmitting
              ? 'Submitting your enquiry...'
              : submitted
                ? 'Enquiry submitted.'
                : errorFallback
                  ? 'Online delivery is temporarily unavailable. You can open an email draft below.'
                  : ''}
          </div>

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
                {submitted.mode === 'endpoint' ? 'Enquiry Sent' : 'Enquiry Draft Ready'}
              </h2>
              {submitted.mode === 'endpoint' ? (
                <p className="mt-2 text-sm text-slate-600">
                  Thank you. Your commercial enquiry has been sent to our sales team, who will respond
                  shortly.
                </p>
              ) : (
                <>
                  <p className="mt-2 text-sm text-slate-600">
                    Click below to open your pre-filled email to{' '}
                    <span className="font-semibold text-navy-900">
                      {company.headOffice.salesEmail}
                    </span>
                    .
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
                <Button
                  variant="ghost"
                  onClick={() => {
                    resetFormState();
                    setSubmitted(null);
                  }}
                >
                  Submit Another Enquiry
                </Button>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register('website')}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-semibold text-navy-900">
                    Full Name <span className="text-amber-700">*</span>
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                    {...register('fullName')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    placeholder="Your name"
                  />
                  {errors.fullName && (
                    <p id="fullName-error" role="alert" className="mt-1 text-xs text-red-600">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-navy-900">
                    Phone <span className="text-amber-700">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                    {...register('phone')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    placeholder="+91 ..."
                  />
                  {errors.phone && (
                    <p id="phone-error" role="alert" className="mt-1 text-xs text-red-600">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-navy-900">
                    Email <span className="text-amber-700">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    {...register('email')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    placeholder="name@company.com"
                  />
                  {errors.email && (
                    <p id="email-error" role="alert" className="mt-1 text-xs text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="companyName" className="block text-sm font-semibold text-navy-900">
                    Company
                  </label>
                  <input
                    id="companyName"
                    type="text"
                    aria-invalid={Boolean(errors.companyName)}
                    aria-describedby={errors.companyName ? 'companyName-error' : undefined}
                    {...register('companyName')}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    placeholder="Organisation name"
                  />
                  {errors.companyName && (
                    <p id="companyName-error" role="alert" className="mt-1 text-xs text-red-600">
                      {errors.companyName.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="product" className="block text-sm font-semibold text-navy-900">
                    Product <span className="text-amber-700">*</span>
                  </label>
                  <select
                    id="product"
                    aria-invalid={Boolean(errors.product)}
                    aria-describedby={errors.product ? 'product-error' : undefined}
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
                    <p id="product-error" role="alert" className="mt-1 text-xs text-red-600">
                      {errors.product.message}
                    </p>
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
                    placeholder='e.g. 553, 4" x 4", 75% Si'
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
                  aria-invalid={Boolean(errors.comments)}
                  aria-describedby={errors.comments ? 'comments-error' : undefined}
                  {...register('comments')}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                  placeholder="Any additional requirements, preferred port/branch, or delivery schedule..."
                />
                {errors.comments && (
                  <p id="comments-error" role="alert" className="mt-1 text-xs text-red-600">
                    {errors.comments.message}
                  </p>
                )}
              </div>

              {errorFallback && (
                <div
                  role="alert"
                  className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-slate-800"
                >
                  {errorFallback.code === 'rate_limited' ? (
                    <>
                      <p className="font-medium text-navy-900">
                        Too many attempts. Please wait a few minutes and try again, or call our
                        sales desk.
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        {primaryPhone && (
                          <a
                            href={primaryPhone.href}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 underline hover:text-amber-700"
                          >
                            <Phone className="h-4 w-4" />
                            {primaryPhone.label}
                          </a>
                        )}
                        <a
                          href={`mailto:${company.headOffice.salesEmail}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 underline hover:text-amber-700"
                        >
                          <Mail className="h-4 w-4" />
                          {company.headOffice.salesEmail}
                        </a>
                      </div>
                      <p className="text-xs text-slate-600">
                        <a
                          href={errorFallback.mailtoUrl}
                          className="inline-flex items-center gap-1 underline hover:text-navy-900"
                        >
                          Open an email draft instead
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-medium text-navy-900">
                        Online enquiry submission is temporarily unavailable. Please open your
                        pre-filled email draft or contact our sales desk directly.
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <Button href={errorFallback.mailtoUrl} variant="primary" size="sm">
                          Open email draft
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                        {primaryPhone && (
                          <a
                            href={primaryPhone.href}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 underline hover:text-amber-700"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            {primaryPhone.label}
                          </a>
                        )}
                        <a
                          href={`mailto:${company.headOffice.salesEmail}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 underline hover:text-amber-700"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          {company.headOffice.salesEmail}
                        </a>
                      </div>
                    </>
                  )}
                </div>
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
