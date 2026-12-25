// Seluruh isi situs untuk kedua bahasa, disusun SEKALI saat modul dimuat.
// Data Indonesia di src/data/* adalah sumber utama; versi Inggris = data itu + penimpa di ./en/*.
import { profile, philosophy } from '../data/profile'
import { academic } from '../data/academic'
import { experience, filters } from '../data/experience'
import { featuredAward, awards } from '../data/awards'
import { research } from '../data/research'
import { visibleProjects } from '../data/projects'
import { creative } from '../data/creative'
import { stack } from '../data/stack'
import { documents } from '../data/documents'
import { posts } from '../data/blog'
import { agentGroups } from '../data/agents'
import { experienceDetail, awardDetail } from '../data/details'
import { voyage } from '../data/voyage'
import { credits } from '../data/credits'
import { gym } from '../data/gym'
import { repos } from '../data/repos'
import { likes } from '../data/likes'
import { hki, wall } from '../data/hki'
import { merge, mergeById } from './merge'
import * as enProfile from './en/profile'
import * as enExperience from './en/experience'
import * as enProjects from './en/projects'
import * as enCreative from './en/creative'
import * as enDetails from './en/details'
import * as enBlog from './en/blog'
import * as enVoyage from './en/voyage'
import * as enGym from './en/gym'
import * as enRepos from './en/repos'
import * as enLikes from './en/likes'
import * as enHki from './en/hki'

const indonesian = {
  profile, philosophy, academic, experience, filters, featuredAward, awards, research,
  projects: visibleProjects, creative, stack, documents, experienceDetail, awardDetail,
  posts, agentGroups, voyage, credits, gym, repos, likes, hki, wall,
}

const mergeMap = (base, over) => Object.fromEntries(Object.entries(base).map(([id, d]) => [id, merge(d, over[id])]))

const english = {
  ...indonesian,
  profile: merge(profile, enProfile.profile),
  philosophy: merge(philosophy, enProfile.philosophy),
  academic: merge(academic, enProfile.academic),
  stack: merge(stack, enProfile.stack),
  documents: mergeById(documents, enProfile.documents),
  experience: mergeById(experience, enExperience.experience),
  filters: merge(filters, enExperience.filters),
  featuredAward: merge(featuredAward, enExperience.featuredAward),
  awards: mergeById(awards, enExperience.awards),
  projects: mergeById(visibleProjects, enProjects.projects),
  research: mergeById(research, enProjects.research),
  creative: mergeById(creative, enCreative.creative),
  experienceDetail: mergeMap(experienceDetail, enDetails.experienceDetail),
  awardDetail: mergeMap(awardDetail, enDetails.awardDetail),
  posts: mergeById(posts, enBlog.posts),
  agentGroups: merge(agentGroups, enBlog.agentGroups),
  voyage: merge(voyage, enVoyage.voyage),
  credits: merge(credits, enVoyage.credits),
  gym: merge(gym, enGym.gym),
  repos: mergeById(repos, enRepos.repos),
  likes: merge(likes, enLikes.likes),
  hki: merge(hki, enHki.hki),
  wall: mergeById(wall, enHki.wall),
}

export const content = { id: indonesian, en: english }
