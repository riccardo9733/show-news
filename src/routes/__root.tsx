import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import { AppShell } from '@astryxdesign/core/AppShell'
import { Icon } from '@astryxdesign/core/Icon'
import { TopNav, TopNavHeading } from '@astryxdesign/core/TopNav'
import { FilmIcon } from '@/components/MediaIcons'

export interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
})

function RootLayout() {
  return (
    <AppShell
      variant="surface"
      height="auto"
      topNav={
        <TopNav
          heading={
            <TopNavHeading
              logo={<Icon icon={FilmIcon} size="md" color="accent" />}
              heading="show-news"
              subheading="Uscite settimanali · Streaming & Cinema"
              headingHref="/"
            />
          }
        />
      }
    >
      <Outlet />
    </AppShell>
  )
}
