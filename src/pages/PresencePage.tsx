import { useState } from 'react';
import { branches, Branch } from '../data/branches';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { IndiaMap } from '../components/IndiaMap';
import { BranchCard } from '../components/BranchCard';

export default function PresencePage() {
  const [selectedBranch, setSelectedBranch] = useState<Branch>(branches[0]!);

  return (
    <>
      <SeoHead
        title="Pan-India Presence"
        description="Kothari Metals Limited operates from its Kolkata Head Office and 6 regional branches in Mumbai (Taloja), Ahmedabad, Chennai, Manesar, Bangalore, and Ludhiana."
        path="/presence"
      />

      <Section variant="dark" className="!py-16 md:!py-20">
        <Reveal>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Distribution Network
          </span>
          <h1 className="mt-3 font-heading text-4xl font-bold text-white sm:text-5xl">
            Pan-India Presence
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Strategically positioned warehouses and regional sales offices across India’s major
            ports and industrial corridors.
          </p>
        </Reveal>
      </Section>

      <Section variant="light">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <IndiaMap
              branches={branches}
              selectedId={selectedBranch.id}
              onSelect={setSelectedBranch}
            />
          </div>

          <div className="lg:col-span-7">
            <div className="mb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Selected Location
              </span>
              <h2 className="mt-1 font-heading text-2xl font-bold text-navy-900">
                {selectedBranch.label}
              </h2>
            </div>
            <BranchCard branch={selectedBranch} active />
          </div>
        </div>

        <div className="mt-14">
          <h2 className="font-heading text-2xl font-bold text-navy-900">
            All Offices &amp; Warehouses
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {branches.map((branch) => (
              <BranchCard
                key={branch.id}
                branch={branch}
                active={selectedBranch.id === branch.id}
                onSelect={() => setSelectedBranch(branch)}
              />
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
