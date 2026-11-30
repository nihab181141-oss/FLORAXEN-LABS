import { Link } from 'react-router-dom';
import { companies } from '@/data/companies';

function CompanyLink({ company }: { company: (typeof companies)[number] }) {
  const content = (
    <>
      <img
        src={company.logoSrc}
        alt={company.name}
        width={36}
        height={36}
        loading="lazy"
        decoding="async"
        className="w-8 h-8 sm:w-9 sm:h-9 object-contain opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
      />
      <span className="text-sm sm:text-base font-semibold text-body group-hover:text-heading transition-colors duration-300">
        {company.name}
      </span>
    </>
  );

  const className = 'group inline-flex items-center gap-3 px-2 py-1 rounded-lg';

  if (company.external) {
    return (
      <a href={company.href} target="_blank" rel="noopener noreferrer" className={className}>
        {content}
      </a>
    );
  }

  return (
    <Link to={company.href} className={className}>
      {content}
    </Link>
  );
}

export default function OurCompanies() {
  return (
    <section className="py-16 border-t border-border cv-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-sm font-semibold tracking-widest text-body uppercase mb-8">
          Our Companies
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-14">
          {companies.map((company) => (
            <CompanyLink key={company.name} company={company} />
          ))}
        </div>
      </div>
    </section>
  );
}
