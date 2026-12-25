import Voyage from '../sections/Voyage'
import ProjectDeck from '../sections/ProjectDeck'
import About from '../sections/About'
import Likes from '../sections/Likes'
import Records from '../sections/Records'
import Github from '../sections/Github'
import GymTeaser from '../sections/GymTeaser'
import Explore from '../sections/Explore'
import Stack from '../sections/Stack'
import Documents from '../sections/Documents'

export default function HomePage() {
  return (
    <>
      <Voyage />
      <ProjectDeck />
      <About />
      <Likes />
      <Github />
      <Records />
      <GymTeaser />
      <Explore />
      <Stack />
      <Documents />
    </>
  )
}
