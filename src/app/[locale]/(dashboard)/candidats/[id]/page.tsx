import { redirect } from 'next/navigation';

export default async function CandidatByIdRedirect({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  redirect(`/${locale}/candidats/details?id=${encodeURIComponent(id)}`);
}
