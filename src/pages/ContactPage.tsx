import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, ExternalLink, Loader2, Mail, Phone, Send } from 'lucide-react';
import { branches, Branch } from '../data/branches';
import { company } from '../data/company';
import { contactFormSchema, type ContactFormValues } from '../../api/_lib/enquirySchema';
import { parsePhones } from '../lib/phone';
import { EnquiryDeliveryError, submitEnquiry } from '../services/enquiryService';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { BranchCard } from '../components/BranchCard';
import { Button } from '../components/Button';
import { TransitionLink } from '../components/TransitionLink';

export default function ContactPage() {
  const [selectedBranch, setSelectedBranch] = useState<Branch>(branches[0]!);
  const renderTimeRef = useRef<number>(Date.now());
  const submittingRef = useRef(false);
  const [submitted, setSubmitted] = useState<{ mode: 'endpoint' | 'mailto'; mailtoUrl?: string } | null>(
    null,
  );
  const [errorFallback, setErrorFallback] = useState<{ mailtoUrl: string; code: string } | null>(
    null,
  );

  const primaryPhone = parsePhones(company.headOffice.phones[0] ?? '')[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    shouldFocusError: true,
    defaultValues: { website: '' },
  });

  const resetFormState = () => {
    renderTimeRef.current = Date.now();
    reset({
      fullName: '',
      phone: '',
      email: '',
      subject: '',
      comments: '',
      website: '',
    });
  };

  const onSubmit = async (data: ContactFormValues) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setErrorFallback(null);
    try {
      if (data.website && data.website.length > 0) {
        setSubmitted({ mode: 'endpoint' });
        return;
      }

      const result = await submitEnquiry({
        formType: 'contact',
        fullName: data.fullName,
        phone: data.phone,
        email: data.email,
        subject: data.subject,
        comments: data.comments,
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

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    selectedBranch.mapQuery,
  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  return (
    <>
      <SeoHead
        title="Contact Us"
        description="Reach Kothari Metals Limited's Kolkata Head Office or regional branches in Mumbai, Ahmedabad, Chennai, Manesar, Bangalore, and Ludhiana."
        path="/contact"
      />

      <Section variant="dark" className="!py-16 md:!py-20">
        <div className="rise-wrap">
          <span
            style={{ '--i': 0 } as React.CSSProperties}
            className="rise block text-xs font-bold uppercase tracking-widest text-amber-400"
          >
            Get In Touch
          </span>
        </div>
        <div className="rise-wrap mt-3">
          <h1
            style={{ '--i': 1 } as React.CSSProperties}
            className="rise font-heading text-4xl font-bold text-white sm:text-5xl"
          >
            Contact Kothari Metals Limited
          </h1>
        </div>
        <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-300">
          {company.headOffice.phones.flatMap(parsePhones).map((phone) => (
            <a
              key={`${phone.href}-${phone.label}`}
              href={phone.href}
              className="inline-flex items-center gap-2 hover:text-amber-400"
            >
              <Phone className="h-4 w-4 text-amber-400" />
              {phone.label}
            </a>
          ))}
          <a
            href={`mailto:${company.headOffice.salesEmail}`}
            className="inline-flex items-center gap-2 hover:text-amber-400"
          >
            <Mail className="h-4 w-4 text-amber-400" />
            Sales: {company.headOffice.salesEmail}
          </a>
          <a
            href={`mailto:${company.headOffice.hrEmail}`}
            className="inline-flex items-center gap-2 hover:text-amber-400"
          >
            <Mail className="h-4 w-4 text-amber-400" />
            HR: {company.headOffice.hrEmail}
          </a>
        </div>
      </Section>

      <Section variant="light">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Branch Selector & Map */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <h2 className="font-heading text-2xl font-bold text-navy-900">
                Select a Branch Office
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {branches.map((branch) => (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setSelectedBranch(branch)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                      selectedBranch.id === branch.id
                        ? 'bg-navy-900 text-amber-400'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {branch.city}
                  </button>
                ))}
              </div>
            </div>

            <BranchCard branch={selectedBranch} active />

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <iframe
                title={`Map of ${selectedBranch.label}`}
                src={mapEmbedUrl}
                className="h-72 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
              <h2 className="font-heading text-2xl font-bold text-navy-900">Send a Message</h2>
              <p className="mt-1 text-sm text-slate-600">
                For product quotes, you can also use our{' '}
                <TransitionLink to="/enquiry" className="font-semibold text-amber-700 underline">
                  dedicated enquiry form
                </TransitionLink>
                .
              </p>

              <div role="status" aria-live="polite" className="sr-only">
                {isSubmitting
                  ? 'Sending your message...'
                  : submitted
                    ? 'Message sent.'
                    : errorFallback
                      ? 'Online delivery is temporarily unavailable. You can open an email draft below.'
                      : ''}
              </div>

              {submitted ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                  <h3 className="mt-3 font-heading text-xl font-bold text-navy-900">
                    {submitted.mode === 'endpoint' ? 'Message Sent' : 'Message Draft Ready'}
                  </h3>
                  {submitted.mode === 'endpoint' ? (
                    <p className="mt-2 text-sm text-slate-600">
                      Thank you for contacting us. Our team will respond shortly.
                    </p>
                  ) : (
                    submitted.mailtoUrl && (
                      <div className="mt-4">
                        <Button href={submitted.mailtoUrl} variant="primary">
                          Open Email Draft
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    )
                  )}
                  <div className="mt-5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        resetFormState();
                        setSubmitted(null);
                      }}
                    >
                      Send Another Message
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
                  <div className="hidden" aria-hidden="true">
                    <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
                  </div>

                  <div>
                    <label htmlFor="c-name" className="block text-sm font-semibold text-navy-900">
                      Full Name *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'c-name-error' : undefined}
                      {...register('fullName')}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    />
                    {errors.fullName && (
                      <p id="c-name-error" role="alert" className="mt-1 text-xs text-red-600">
                        {errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="c-phone" className="block text-sm font-semibold text-navy-900">
                      Phone *
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'c-phone-error' : undefined}
                      {...register('phone')}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    />
                    {errors.phone && (
                      <p id="c-phone-error" role="alert" className="mt-1 text-xs text-red-600">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="c-email" className="block text-sm font-semibold text-navy-900">
                      Email *
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'c-email-error' : undefined}
                      {...register('email')}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    />
                    {errors.email && (
                      <p id="c-email-error" role="alert" className="mt-1 text-xs text-red-600">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="c-subject" className="block text-sm font-semibold text-navy-900">
                      Subject *
                    </label>
                    <input
                      id="c-subject"
                      type="text"
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? 'c-subject-error' : undefined}
                      {...register('subject')}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    />
                    {errors.subject && (
                      <p id="c-subject-error" role="alert" className="mt-1 text-xs text-red-600">
                        {errors.subject.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="c-msg" className="block text-sm font-semibold text-navy-900">
                      Message *
                    </label>
                    <textarea
                      id="c-msg"
                      rows={4}
                      aria-invalid={Boolean(errors.comments)}
                      aria-describedby={errors.comments ? 'c-msg-error' : undefined}
                      {...register('comments')}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    />
                    {errors.comments && (
                      <p id="c-msg-error" role="alert" className="mt-1 text-xs text-red-600">
                        {errors.comments.message}
                      </p>
                    )}
                  </div>

                  {errorFallback && (
                    <div
                      role="alert"
                      className="space-y-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-slate-800"
                    >
                      {errorFallback.code === 'rate_limited' ? (
                        <>
                          <p className="font-medium text-navy-900">
                            Too many attempts. Please wait a few minutes and try again, or call our
                            sales desk.
                          </p>
                          <div className="flex flex-wrap items-center gap-2.5">
                            {primaryPhone && (
                              <a
                                href={primaryPhone.href}
                                className="inline-flex items-center gap-1 font-semibold text-navy-900 underline"
                              >
                                <Phone className="h-3 w-3" />
                                {primaryPhone.label}
                              </a>
                            )}
                            <a
                              href={`mailto:${company.headOffice.salesEmail}`}
                              className="inline-flex items-center gap-1 font-semibold text-navy-900 underline"
                            >
                              <Mail className="h-3 w-3" />
                              {company.headOffice.salesEmail}
                            </a>
                          </div>
                          <p className="text-[11px] text-slate-600">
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
                            Online message delivery is temporarily unavailable. Open an email draft
                            or reach us directly:
                          </p>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <Button href={errorFallback.mailtoUrl} variant="primary" size="sm">
                              Open email draft
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Button>
                            {primaryPhone && (
                              <a
                                href={primaryPhone.href}
                                className="inline-flex items-center gap-1 font-semibold text-navy-900 underline"
                              >
                                <Phone className="h-3 w-3" />
                                {primaryPhone.label}
                              </a>
                            )}
                            <a
                              href={`mailto:${company.headOffice.salesEmail}`}
                              className="inline-flex items-center gap-1 font-semibold text-navy-900 underline"
                            >
                              <Mail className="h-3 w-3" />
                              {company.headOffice.salesEmail}
                            </a>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
