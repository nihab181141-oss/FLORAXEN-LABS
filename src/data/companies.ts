export interface Company {
  name: string;
  href: string;
  external: boolean;
  logoSrc: string;
  shortDescription: string;
}

export const companies: Company[] = [
  {
    name: 'Floraxen Labs',
    href: '/',
    external: false,
    logoSrc: '/brand/floraxen-mark.webp',
    shortDescription: 'Websites, AI automation, and business systems.',
  },
  {
    name: 'Lumora Studio',
    href: 'https://lumorastudio-two.vercel.app/',
    external: true,
    logoSrc: '/brand/lumora-studio-mark.webp',
    shortDescription: 'A creative studio project under the same roof.',
  },
  {
    name: 'MedProfile Bangladesh',
    href: 'https://medprofile-bangladesh.vercel.app/',
    external: true,
    logoSrc: '/brand/medprofile-mark.webp',
    shortDescription: 'Digital professional profiles for doctors in Bangladesh.',
  },
];
