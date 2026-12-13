import { createFileRoute } from '@tanstack/react-router'
import { Heading } from '@astryxdesign/core/Heading'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return (
    <VStack as="section" gap={2} padding={6}>
      <Heading level={1}>show-news</Heading>
      <Text as="p" color="secondary">
        Weekly releases of movies and TV series.
      </Text>
    </VStack>
  )
}
