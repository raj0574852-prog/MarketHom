import { Metadata } from 'next';
import { CANONICAL_SITE_URL } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Our Services | EducationHom',
  description: 'Explore our premium digital marketing services including SEO, AI SEO, PPC, Link Building, and Web Development.',
  keywords: ['digital marketing services', 'SEO services', 'AI SEO', 'PPC management', 'link building', 'web development', 'EducationHom'],
  publisher: 'EducationHom',
  alternates: {
    canonical: `${CANONICAL_SITE_URL}/services`,
  },
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
