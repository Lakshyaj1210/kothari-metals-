import { Building2, Mail, MapPin as MapPinIcon, Phone, User } from 'lucide-react';
import { Branch } from '../data/branches';
import { parsePhones } from '../lib/phone';

interface BranchCardProps {
  branch: Branch;
  active?: boolean;
  onSelect?: () => void;
}

export function BranchCard({ branch, active = false, onSelect }: BranchCardProps) {
  return (
    <div
      onClick={onSelect}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect();
              }
            }
          : undefined
      }
      className={`rounded-2xl border p-6 transition-all duration-200 ${
        active
          ? 'border-amber-500 bg-white shadow-[var(--shadow-card-hover)] ring-2 ring-amber-500/20'
          : 'border-slate-200 bg-white shadow-[var(--shadow-card)] hover:border-navy-900/30'
      } ${onSelect ? 'cursor-pointer' : ''}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-amber-400">
            <Building2 className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-heading text-lg font-bold text-navy-900">{branch.label}</h3>
            <p className="text-xs font-medium text-slate-500">{branch.state}</p>
          </div>
        </div>
        {branch.isHeadOffice && (
          <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-600">
            Head Office
          </span>
        )}
        {branch.established && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Est. {branch.established}
          </span>
        )}
      </div>

      <div className="mt-4 space-y-2.5 text-sm text-slate-600">
        <div className="flex items-start gap-2.5">
          <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" />
          <span>{branch.address}</span>
        </div>

        {branch.contactPersons && branch.contactPersons.length > 0 && (
          <div className="flex items-start gap-2.5">
            <User className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" />
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {branch.contactPersons.length > 1 ? 'Contact Persons' : 'Contact Person'}:{' '}
              </span>
              <span className="font-medium text-navy-900">
                {branch.contactPersons.join(', ')}
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1">
          {branch.phones.flatMap(parsePhones).map((phone) => (
            <a
              key={`${phone.href}-${phone.label}`}
              href={phone.href}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-900 hover:text-amber-600"
            >
              <Phone className="h-3.5 w-3.5 text-amber-600" />
              {phone.label}
            </a>
          ))}
        </div>

        <div>
          <a
            href={`mailto:${branch.email}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-900 hover:text-amber-600"
          >
            <Mail className="h-3.5 w-3.5 text-amber-600" />
            {branch.email}
          </a>
        </div>
      </div>
    </div>
  );
}
