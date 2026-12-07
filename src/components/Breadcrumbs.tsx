import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export default function Breadcrumbs({
  items,
  className = '',
  light = false,
}: {
  items: BreadcrumbItem[];
  className?: string;
  light?: boolean;
}) {
  return (
    <nav aria-label="Breadcrumb" className={`text-sm ${className}`}>
      <ol
        className={cn(
          'flex flex-wrap items-center justify-center gap-1.5',
          light ? 'text-sky-100/85' : 'text-body'
        )}
      >
        <li>
          <Link
            to="/"
            className={cn(
              'transition-colors font-medium',
              light ? 'hover:text-white' : 'hover:text-primary'
            )}
          >
            Home
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <Fragment key={`${item.label}-${idx}`}>
              <li aria-hidden="true" className={cn('flex items-center', light ? 'text-sky-200/70' : 'text-body/60')}>
                <ChevronRight className="w-3.5 h-3.5" />
              </li>
              <li>
                {isLast || !item.to ? (
                  <span aria-current="page" className={cn('font-semibold', light ? 'text-white' : 'text-heading')}>
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.to}
                    className={cn(
                      'transition-colors font-medium',
                      light ? 'hover:text-white' : 'hover:text-primary'
                    )}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
