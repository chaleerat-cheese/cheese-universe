import Link from 'next/link';
import { Button } from '@universe/ui';
import { cn } from '@universe/utils';

export default function PortfolioPage() {
  return (
    <main className={cn('mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16')}>
      <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-amber-700">Cheese&apos;s Universe</p>
      <h1 className="max-w-3xl text-5xl font-bold tracking-tight sm:text-7xl">Building thoughtful digital experiences and playful worlds.</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-600">A professional portfolio for a frontend-focused full-stack developer and independent illustrator.</p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Button className="bg-stone-900 text-white">Explore the portfolio</Button>
        <Link className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold" href="http://localhost:3001">Visit PolarCaptain Village</Link>
      </div>
    </main>
  );
}
