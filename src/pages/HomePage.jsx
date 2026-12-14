import Landing from '../sections/Landing'
import Projects from '../sections/Projects'
import Stack from '../sections/Stack'
import AgentWork from '../sections/AgentWork'
import Explore from '../sections/Explore'
import Documents from '../sections/Documents'

// The main page is about software: apps and web first, then games, then the stack.
// Creative work and college life live on their own pages (see Explore).
export default function HomePage() {
  return (
    <>
      <Landing />
      <Projects kind="apps" />
      <Projects kind="games" />
      <Stack />
      <AgentWork />
      <Explore />
      <Documents />
    </>
  )
}
