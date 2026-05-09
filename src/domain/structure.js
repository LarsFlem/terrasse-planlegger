import { FOUNDATIONS } from './foundations.js'
import { JOIST_DIMENSIONS } from './joists.js'

const SHARED_POST_TOLERANCE_MM = 100

export function computeStructure(section) {
  const foundation = FOUNDATIONS[section.foundation]
  const joist = JOIST_DIMENSIONS[section.joistDimension]
  if (!foundation || !joist) {
    return { beams: [], posts: [], strips: [], gravel: false, postSpacingX: null, beamSpacingY: null }
  }

  if (foundation.type === 'no_separate_supports') {
    return { beams: [], posts: [], strips: [], gravel: true, postSpacingX: null, beamSpacingY: null }
  }

  if (foundation.type === 'continuous_strip') {
    const beamMaxSpacing = Math.min(joist.maxSpanMm, 2400)
    const numBeamLines = Math.max(2, Math.ceil(section.width / beamMaxSpacing) + 1)
    const positions = []
    for (let i = 0; i < numBeamLines; i++) {
      positions.push((i / (numBeamLines - 1)) * section.width)
    }
    const beamSpacingY = section.width / (numBeamLines - 1)
    return { beams: positions, posts: [], strips: positions, gravel: false, postSpacingX: null, beamSpacingY }
  }

  const beamMaxSpacing = Math.min(foundation.maxSpacingMm, joist.maxSpanMm)
  const numBeamLines = Math.max(2, Math.ceil(section.width / beamMaxSpacing) + 1)
  const beamYs = []
  for (let i = 0; i < numBeamLines; i++) {
    beamYs.push((i / (numBeamLines - 1)) * section.width)
  }
  const beamSpacingY = section.width / (numBeamLines - 1)

  const postsPerBeam = Math.max(2, Math.ceil(section.length / foundation.maxSpacingMm) + 1)
  const postXs = []
  for (let i = 0; i < postsPerBeam; i++) {
    postXs.push((i / (postsPerBeam - 1)) * section.length)
  }
  const postSpacingX = section.length / (postsPerBeam - 1)

  const posts = []
  for (const y of beamYs) {
    for (const x of postXs) {
      posts.push({ x, y })
    }
  }

  return { beams: beamYs, posts, strips: [], gravel: false, postSpacingX, beamSpacingY }
}

export function computeSharedPosts(project) {
  const sharedByFoundation = new Map()
  const positionsByFoundation = new Map()

  for (const section of project.sections) {
    const foundation = FOUNDATIONS[section.foundation]
    if (!foundation || foundation.type !== 'discrete_posts') continue

    const struct = computeStructure(section)
    if (!positionsByFoundation.has(section.foundation)) {
      positionsByFoundation.set(section.foundation, [])
    }
    const list = positionsByFoundation.get(section.foundation)
    for (const post of struct.posts) {
      list.push({
        wx: section.position.x + post.x,
        wy: section.position.y + post.y,
        sectionId: section.id
      })
    }
  }

  for (const [foundationId, posts] of positionsByFoundation) {
    let sharedCount = 0
    const sharedPositions = []
    const seen = []
    for (const p of posts) {
      const dup = seen.find(
        (q) =>
          q.sectionId !== p.sectionId &&
          Math.abs(p.wx - q.wx) < SHARED_POST_TOLERANCE_MM &&
          Math.abs(p.wy - q.wy) < SHARED_POST_TOLERANCE_MM
      )
      if (dup) {
        sharedCount++
        sharedPositions.push({ wx: p.wx, wy: p.wy })
      } else {
        seen.push(p)
      }
    }
    sharedByFoundation.set(foundationId, { count: sharedCount, positions: sharedPositions })
  }

  return sharedByFoundation
}
