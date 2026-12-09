import * as React from 'react'
import { useRoute, segments } from '@/lib/router'
import { Shell } from '@/components/app/Shell'
import { WayfarerProvider } from '@/lib/store'
import { Discover } from '@/pages/Discover'
import { Search } from '@/pages/Search'
import { Experiences } from '@/pages/Experiences'
import { StayDetail } from '@/pages/StayDetail'
import { Checkout } from '@/pages/Checkout'
import { Confirmation } from '@/pages/Confirmation'
import { Trips } from '@/pages/Trips'
import { NotFound } from '@/pages/NotFound'
import { APP } from '@/lib/site'

const TITLES: Record<string, string> = {
  '/': `${APP.name} — stays and experiences, worldwide`,
  '/search': `Stays — ${APP.name}`,
  '/experiences': `Experiences — ${APP.name}`,
  '/checkout': `Checkout — ${APP.name}`,
  '/confirmation': `Booking confirmed — ${APP.name}`,
  '/trips': `My trips — ${APP.name}`,
}

export default function App() {
  const route = useRoute()
  const parts = segments(route)
  const base = `/${parts[0] ?? ''}`

  React.useEffect(() => {
    document.title = TITLES[base] ?? `${APP.name} — book the world`
  }, [base])

  /* a hash router keeps the scroll position, which reads as a bug on a new page */
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [route])

  return (
    <WayfarerProvider>
      <Shell>{render(parts)}</Shell>
    </WayfarerProvider>
  )
}

function render(parts: string[]) {
  const [head, param] = parts
  switch (head ?? '') {
    case '':
      return <Discover />
    case 'search':
      return <Search />
    case 'experiences':
      return <Experiences />
    case 'stay':
      return param ? <StayDetail stayId={param} /> : <Search />
    case 'checkout':
      return <Checkout />
    case 'confirmation':
      return <Confirmation />
    case 'trips':
      return <Trips />
    default:
      return <NotFound />
  }
}
