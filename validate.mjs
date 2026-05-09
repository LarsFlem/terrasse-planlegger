import { calculateProjectBom, calculateSectionBom } from './src/domain/bomCalculator.js'
import { evaluateProject, SEVERITY } from './src/domain/compatibility.js'

function test(name, fn) {
  try {
    fn()
    console.log(`PASS  ${name}`)
  } catch (err) {
    console.log(`FAIL  ${name}: ${err.message}`)
    process.exitCode = 1
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

const goodSection = {
  id: 's1',
  name: 'Seksjon 1',
  length: 4000, width: 2500, height: 400,
  shape: 'rectangle',
  position: { x: 0, y: 0 },
  rotation: 0,
  terrain: 'plen', slopePercent: 0,
  foundation: 'punktfundament',
  boardType: 'trykkimpregnert', boardDimension: '28x120',
  joistDimension: '48x148', joistSpacing: 400
}

const project = {
  id: 'p1', name: 'Test', sections: [goodSection], prices: {}
}

test('BOM calc returns lines for a default section', () => {
  const bom = calculateSectionBom(goodSection)
  assert(bom.lines.length >= 4, `expected >=4 lines, got ${bom.lines.length}`)
  assert(bom.totalNok > 0, `expected totalNok > 0, got ${bom.totalNok}`)
  assert(bom.areaM2 === 10, `expected area 10 m2, got ${bom.areaM2}`)
})

test('BOM contains terrassebord and bjelkelag and skruer', () => {
  const bom = calculateSectionBom(goodSection)
  const components = bom.lines.map(l => l.component)
  assert(components.some(c => c.includes('Terrassebord')), 'no terrassebord')
  assert(components.some(c => c === 'Bjelkelag'), 'no bjelkelag')
  assert(components.some(c => c === 'Terrasseskruer rustfri'), 'no skruer')
})

test('Project BOM aggregates and has totalAreaM2', () => {
  const bom = calculateProjectBom(project)
  assert(bom.totalAreaM2 === 10, `expected total area 10, got ${bom.totalAreaM2}`)
  assert(bom.aggregated.length > 0, 'expected aggregated lines')
})

test('Good combo has no errors/warnings', () => {
  const issues = evaluateProject(project)
  const errors = issues.filter(i => i.severity === SEVERITY.ERROR)
  assert(errors.length === 0, `expected no errors, got ${JSON.stringify(errors)}`)
})

test('Skruefundament + stein triggers error', () => {
  const bad = { ...goodSection, foundation: 'skruefundament', terrain: 'stein' }
  const issues = evaluateProject({ ...project, sections: [bad] })
  const errors = issues.filter(i => i.severity === SEVERITY.ERROR)
  assert(errors.some(e => e.message.includes('fjellgrunn') || e.message.includes('Skruefundament')), `expected fjellgrunn error, got ${JSON.stringify(issues)}`)
})

test('Direkte_grus + lav høyde triggers warning', () => {
  const bad = { ...goodSection, foundation: 'direkte_grus', terrain: 'grus', height: 100 }
  const issues = evaluateProject({ ...project, sections: [bad] })
  assert(issues.some(i => i.message.includes('luft')), `expected luft warning, got ${JSON.stringify(issues)}`)
})

test('Tynne bord + stor c/c triggers warning', () => {
  const bad = { ...goodSection, boardDimension: '28x120', joistSpacing: 800 }
  const issues = evaluateProject({ ...project, sections: [bad] })
  assert(issues.some(i => i.message.includes('senteravstand') || i.message.includes('fleks')), `expected board flex warning, got ${JSON.stringify(issues)}`)
})

test('Adjacent sections with different foundations triggers info', () => {
  const a = { ...goodSection, id: 'a', name: 'A', position: { x: 0, y: 0 }, length: 3000 }
  const b = { ...goodSection, id: 'b', name: 'B', position: { x: 3000, y: 0 }, foundation: 'direkte_grus', terrain: 'grus' }
  const issues = evaluateProject({ ...project, sections: [a, b] })
  assert(issues.some(i => i.message.includes('dilatasjonsfuge')), `expected dilatasjonsfuge info, got ${JSON.stringify(issues)}`)
})

test('Adjacent sections with different heights triggers warning', () => {
  const a = { ...goodSection, id: 'a', name: 'A', position: { x: 0, y: 0 }, length: 3000, height: 400 }
  const b = { ...goodSection, id: 'b', name: 'B', position: { x: 3000, y: 0 }, height: 200 }
  const issues = evaluateProject({ ...project, sections: [a, b] })
  assert(issues.some(i => i.message.includes('høyde') || i.message.includes('Bygg trinn')), `expected height warning, got ${JSON.stringify(issues)}`)
})

test('Leire + non-frostsafe foundation + low height triggers warning', () => {
  const bad = { ...goodSection, terrain: 'leire', foundation: 'punktfundament', height: 400 }
  const issues = evaluateProject({ ...project, sections: [bad] })
  assert(issues.some(i => i.message.includes('frostfri') || i.message.includes('Leire')), `expected leire warning, got ${JSON.stringify(issues)}`)
})

test('Two adjacent same-type sections share posts in BOM', () => {
  const a = { ...goodSection, id: 'a', name: 'A', position: { x: 0, y: 0 }, length: 3600, width: 2400 }
  const b = { ...goodSection, id: 'b', name: 'B', position: { x: 3600, y: 0 }, length: 3600, width: 2400 }
  const proj = { ...project, sections: [a, b] }
  const sep = calculateProjectBom({ ...project, sections: [a] }).aggregated.find(l => l.component.includes('Punktfundament'))
  const bom = calculateProjectBom(proj)
  const fnd = bom.aggregated.find(l => l.component.includes('Punktfundament'))
  assert(bom.sharedFoundations.length === 1, `expected 1 shared foundation entry, got ${JSON.stringify(bom.sharedFoundations)}`)
  assert(fnd.qty < sep.qty * 2, `expected combined qty (${fnd.qty}) < 2× single (${sep.qty * 2})`)
})

test('Two adjacent different-type sections do NOT share posts', () => {
  const a = { ...goodSection, id: 'a', name: 'A', foundation: 'punktfundament', position: { x: 0, y: 0 }, length: 3600 }
  const b = { ...goodSection, id: 'b', name: 'B', foundation: 'skruefundament', position: { x: 3600, y: 0 }, length: 3600 }
  const bom = calculateProjectBom({ ...project, sections: [a, b] })
  assert(bom.sharedFoundations.length === 0, `expected no shared foundations, got ${JSON.stringify(bom.sharedFoundations)}`)
})

console.log('\n--- BOM eksempel ---')
const bom = calculateProjectBom(project)
for (const line of bom.aggregated) {
  console.log(`  ${line.component.padEnd(30)} ${line.dimension.padEnd(20)} ${String(line.qty).padStart(6)} ${line.unit.padEnd(4)} = ${line.sumNok} kr`)
}
console.log(`  TOTAL: ${bom.totalNok} kr (${bom.totalAreaM2} m²)`)
