import { redirect } from 'next/navigation';

import { defaultLocale } from '@/config/locale';

export default function IndexPage() {
  const locale = defaultLocale || 'en';
  redirect(`/${locale}`);
}
