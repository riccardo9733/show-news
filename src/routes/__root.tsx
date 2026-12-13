import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import { AppShell } from '@astryxdesign/core/AppShell'
import { Icon } from '@astryxdesign/core/Icon'
import { TopNav, TopNavHeading } from '@astryxdesign/core/TopNav'

export interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
})

function RootLayout() {
  return (
    <AppShell
      variant="wash"
      height="auto"
      topNav={
        <TopNav
          heading={
            <TopNavHeading
              logo={<Icon icon="calendar" size="md" color="accent" />}
              heading="show-news"
              subheading="Weekly Streaming & Cinema"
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
