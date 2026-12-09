import { ArrowLeft, Compass } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Link } from '@/lib/router'
import { buttonVariants } from '@/components/ui/button'
import { Chip, Container } from '@/components/app/Bits'
import { CITIES } from '@/lib/data'
import { photoUrl } from '@/components/app/SearchBar'

export function NotFound() {
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-[56ch] text-center">
        <span className="wf-mono text-[13px] text-[var(--wf-muted)]">404 · off the map</span>
        <h1 className="wf-h1 mt-3 text-[clamp(1.7rem,4vw,2.4rem)]">This page went travelling</h1>
        <p className="wf-lead mt-4">
          The link is old or mistyped. Everything else is still where you left it — start with a destination.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          {CITIES.slice(0, 6).map((c) => (
            <Chip key={c.id} className="gap-2 py-1.5 pl-1.5">
              <img src={photoUrl(c.photo)} alt="" className="size-5 rounded-full object-cover" />
              {c.name}
            </Chip>
          ))}
        </div>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
            <Compass className="size-4" />
            Back to Explore
          </Link>
          <Link to="/search" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'gap-2')}>
            <ArrowLeft className="size-4" />
            Search stays
          </Link>
        </div>
      </div>
    </Container>
  )
}
