import { useEffect, useRef, useState } from 'react'
import { Stage, Layer, Rect, Text, Line, Group, Circle } from 'react-konva'
import { useProjectStore } from '../../store/projectStore.js'
import {
  bounds,
  fitScale,
  terrainColor,
  snapPosition,
  computeStructure
} from './canvasHelpers.js'
import { computeSharedPosts } from '../../domain/structure.js'
import { BOARD_DIMENSIONS } from '../../domain/boards.js'

const SNAP_THRESHOLD_PX = 12
const ZOOM_FACTOR = 1.15
const MIN_ZOOM_REL = 0.5
const MAX_ZOOM_REL = 30

export default function TopDownView() {
  const containerRef = useRef(null)
  const stageRef = useRef(null)
  const [size, setSize] = useState({ w: 600, h: 400 })

  const project = useProjectStore((s) => s.project)
  const sections = project.sections
  const selectedId = useProjectStore((s) => s.selectedSectionId)
  const selectSection = useProjectStore((s) => s.selectSection)
  const updateSection = useProjectStore((s) => s.updateSection)

  const sharedByFoundation = computeSharedPosts(project)
  const sharedSet = new Set()
  for (const info of sharedByFoundation.values()) {
    for (const p of info.positions) {
      sharedSet.add(`${Math.round(p.wx)}|${Math.round(p.wy)}`)
    }
  }
  function isSharedPost(section, postLocal) {
    const wx = Math.round(section.position.x + postLocal.x)
    const wy = Math.round(section.position.y + postLocal.y)
    for (let dx = -100; dx <= 100; dx += 50) {
      for (let dy = -100; dy <= 100; dy += 50) {
        if (sharedSet.has(`${wx + dx}|${wy + dy}`)) return true
      }
    }
    return false
  }

  const [snapGuides, setSnapGuides] = useState({ x: [], y: [] })
  const [view, setView] = useState({ scale: null, offset: null })
  const [isPanningCursor, setIsPanningCursor] = useState(false)
  const isPanning = useRef(false)
  const panStart = useRef(null)

  useEffect(() => {
    function resize() {
      if (containerRef.current) {
        setSize({
          w: containerRef.current.clientWidth,
          h: containerRef.current.clientHeight
        })
      }
    }
    resize()
    const obs = new ResizeObserver(resize)
    if (containerRef.current) obs.observe(containerRef.current)
    return () => obs.disconnect()
  }, [])

  const b = bounds(sections)
  const contentW = b.maxX - b.minX
  const contentH = b.maxY - b.minY
  const fitS = fitScale(size.w, size.h, contentW, contentH)
  const fitOX = (size.w - contentW * fitS) / 2 - b.minX * fitS
  const fitOY = (size.h - contentH * fitS) / 2 - b.minY * fitS

  const scale = view.scale ?? fitS
  const offsetX = view.offset?.x ?? fitOX
  const offsetY = view.offset?.y ?? fitOY

  function handleWheel(e) {
    e.evt.preventDefault()
    const stage = stageRef.current
    if (!stage) return
    const factor = e.evt.deltaY > 0 ? 1 / ZOOM_FACTOR : ZOOM_FACTOR
    const newScale = Math.max(fitS * MIN_ZOOM_REL, Math.min(fitS * MAX_ZOOM_REL, scale * factor))
    const pointer = stage.getPointerPosition()
    if (!pointer) return
    const wx = (pointer.x - offsetX) / scale
    const wy = (pointer.y - offsetY) / scale
    setView({
      scale: newScale,
      offset: {
        x: pointer.x - wx * newScale,
        y: pointer.y - wy * newScale
      }
    })
  }

  function handleMouseDown(e) {
    if (e.target === e.target.getStage()) {
      isPanning.current = true
      setIsPanningCursor(true)
      panStart.current = {
        clientX: e.evt.clientX,
        clientY: e.evt.clientY,
        offsetX,
        offsetY
      }
    }
  }

  function handleMouseMove(e) {
    if (!isPanning.current) return
    const dx = e.evt.clientX - panStart.current.clientX
    const dy = e.evt.clientY - panStart.current.clientY
    setView({
      scale,
      offset: {
        x: panStart.current.offsetX + dx,
        y: panStart.current.offsetY + dy
      }
    })
  }

  function handleMouseUp() {
    isPanning.current = false
    setIsPanningCursor(false)
  }

  function resetView() {
    setView({ scale: null, offset: null })
  }

  function zoomBy(factor) {
    const newScale = Math.max(fitS * MIN_ZOOM_REL, Math.min(fitS * MAX_ZOOM_REL, scale * factor))
    const cx = size.w / 2
    const cy = size.h / 2
    const wx = (cx - offsetX) / scale
    const wy = (cy - offsetY) / scale
    setView({
      scale: newScale,
      offset: {
        x: cx - wx * newScale,
        y: cy - wy * newScale
      }
    })
  }

  const zoomPct = Math.round((scale / fitS) * 100)
  const isCustomView = view.scale !== null

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        cursor: isPanningCursor ? 'grabbing' : 'default'
      }}
    >
      <Stage
        ref={stageRef}
        width={size.w}
        height={size.h}
        id="topdown-stage"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <Layer>
          {drawGrid(size.w, size.h, scale, offsetX, offsetY)}
          {sections.map((section) => {
            const x = section.position.x * scale + offsetX
            const y = section.position.y * scale + offsetY
            const w = section.length * scale
            const h = section.width * scale
            const isSelected = section.id === selectedId
            const board = BOARD_DIMENSIONS[section.boardDimension]
            const gap = section.boardGap ?? 5
            const boardSpacing = board ? (board.widthMm + gap) * scale : 0
            const struct = computeStructure(section)

            return (
              <Group
                key={section.id}
                x={x}
                y={y}
                draggable
                onClick={() => selectSection(section.id)}
                onTap={() => selectSection(section.id)}
                dragBoundFunc={(pos) => {
                  const worldX = (pos.x - offsetX) / scale
                  const worldY = (pos.y - offsetY) / scale
                  const thresholdMm = SNAP_THRESHOLD_PX / scale
                  const snap = snapPosition(section, worldX, worldY, sections, thresholdMm)
                  setSnapGuides({ x: snap.guideX, y: snap.guideY })
                  return {
                    x: snap.x * scale + offsetX,
                    y: snap.y * scale + offsetY
                  }
                }}
                onDragEnd={(e) => {
                  const newX = (e.target.x() - offsetX) / scale
                  const newY = (e.target.y() - offsetY) / scale
                  updateSection(section.id, {
                    position: {
                      x: Math.round(newX),
                      y: Math.round(newY)
                    }
                  })
                  setSnapGuides({ x: [], y: [] })
                }}
              >
                <Rect
                  width={w}
                  height={h}
                  fill={terrainColor(section.terrain)}
                  opacity={0.3}
                  stroke={isSelected ? '#8b5e34' : '#999'}
                  strokeWidth={isSelected ? 3 : 1.5}
                />
                {struct.gravel && drawGravelPattern(w, h)}
                {drawJoistLines(w, h, section.joistSpacing * scale)}
                {boardSpacing > 0 && drawBoardLines(w, h, boardSpacing)}
                {struct.beams.map((bY, i) => (
                  <Line
                    key={`beam-${i}`}
                    points={[0, bY * scale, w, bY * scale]}
                    stroke="#5a3819"
                    strokeWidth={2.5}
                    opacity={0.65}
                    listening={false}
                  />
                ))}
                {struct.strips.map((sY, i) => (
                  <Line
                    key={`strip-${i}`}
                    points={[0, sY * scale, w, sY * scale]}
                    stroke="#555"
                    strokeWidth={5}
                    opacity={0.5}
                    listening={false}
                  />
                ))}
                {struct.posts.map((p, i) => {
                  const shared = isSharedPost(section, p)
                  return (
                    <Circle
                      key={`post-${i}`}
                      x={p.x * scale}
                      y={p.y * scale}
                      radius={Math.max(3, 80 * scale)}
                      fill={shared ? '#1e6091' : '#5a5a5a'}
                      stroke={shared ? '#0d3a5a' : '#222'}
                      strokeWidth={1}
                      listening={false}
                    />
                  )
                })}
                <Text
                  x={6}
                  y={6}
                  text={section.name}
                  fontSize={13}
                  fontStyle="bold"
                  fill="#2a2a2a"
                  listening={false}
                />
                <Text
                  x={6}
                  y={22}
                  text={`${section.length}×${section.width} mm`}
                  fontSize={11}
                  fill="#555"
                  listening={false}
                />
                <Text
                  x={6}
                  y={36}
                  text={section.terrain}
                  fontSize={11}
                  fill="#555"
                  listening={false}
                />
                {(struct.postSpacingX || struct.beamSpacingY) && (
                  <Text
                    x={6}
                    y={50}
                    text={
                      struct.postSpacingX
                        ? `c/c poster: ${Math.round(struct.postSpacingX)} mm × ${Math.round(struct.beamSpacingY)} mm`
                        : `c/c bæring: ${Math.round(struct.beamSpacingY)} mm`
                    }
                    fontSize={11}
                    fill="#1e6091"
                    fontStyle="italic"
                    listening={false}
                  />
                )}
                {struct.postSpacingX && drawDimensions(struct, scale, w, h)}
              </Group>
            )
          })}
          {snapGuides.x.map((wx, i) => (
            <Line
              key={`gx-${i}`}
              points={[wx * scale + offsetX, 0, wx * scale + offsetX, size.h]}
              stroke="#ef6c00"
              strokeWidth={1}
              dash={[4, 4]}
              listening={false}
            />
          ))}
          {snapGuides.y.map((wy, i) => (
            <Line
              key={`gy-${i}`}
              points={[0, wy * scale + offsetY, size.w, wy * scale + offsetY]}
              stroke="#ef6c00"
              strokeWidth={1}
              dash={[4, 4]}
              listening={false}
            />
          ))}
        </Layer>
      </Stage>

      <div className="canvas-zoom-controls">
        <button onClick={() => zoomBy(1 / ZOOM_FACTOR)} title="Zoom ut">−</button>
        <button
          onClick={resetView}
          title={isCustomView ? 'Tilbakestill til tilpasset visning' : 'Tilpasset visning aktiv'}
          className={isCustomView ? 'reset-active' : ''}
        >
          {zoomPct}%
        </button>
        <button onClick={() => zoomBy(ZOOM_FACTOR)} title="Zoom inn">+</button>
      </div>

      <div className="canvas-hint">
        Hjul = zoom · Dra blank flate = panorer · Dra seksjon = flytt
      </div>
    </div>
  )
}

function drawDimensions(struct, scale, w, h) {
  const elements = []
  const xSpacingPx = struct.postSpacingX * scale
  const ySpacingPx = struct.beamSpacingY * scale
  const COLOR = '#1e6091'

  if (xSpacingPx > 60 && struct.posts.length >= 2) {
    const y0 = struct.beams[0] * scale
    const x1 = 0
    const x2 = struct.postSpacingX * scale
    const offsetY = -16
    const dimY = y0 + offsetY
    elements.push(
      <Line key="dx-line" points={[x1, dimY, x2, dimY]} stroke={COLOR} strokeWidth={0.8} listening={false} />,
      <Line key="dx-tick1" points={[x1, dimY - 4, x1, dimY + 4]} stroke={COLOR} strokeWidth={0.8} listening={false} />,
      <Line key="dx-tick2" points={[x2, dimY - 4, x2, dimY + 4]} stroke={COLOR} strokeWidth={0.8} listening={false} />
    )
    if (xSpacingPx > 80) {
      elements.push(
        <Text
          key="dx-label"
          x={(x1 + x2) / 2 - 30}
          y={dimY - 12}
          width={60}
          align="center"
          text={`${Math.round(struct.postSpacingX)}`}
          fontSize={10}
          fill={COLOR}
          listening={false}
        />
      )
    }
  }

  if (ySpacingPx > 60 && struct.beams.length >= 2) {
    const x0 = struct.posts.length > 0 ? struct.posts[0].x * scale : 0
    const y1 = struct.beams[0] * scale
    const y2 = struct.beams[1] * scale
    const offsetX = -16
    const dimX = x0 + offsetX
    elements.push(
      <Line key="dy-line" points={[dimX, y1, dimX, y2]} stroke={COLOR} strokeWidth={0.8} listening={false} />,
      <Line key="dy-tick1" points={[dimX - 4, y1, dimX + 4, y1]} stroke={COLOR} strokeWidth={0.8} listening={false} />,
      <Line key="dy-tick2" points={[dimX - 4, y2, dimX + 4, y2]} stroke={COLOR} strokeWidth={0.8} listening={false} />
    )
    if (ySpacingPx > 80) {
      elements.push(
        <Text
          key="dy-label"
          x={dimX - 50}
          y={(y1 + y2) / 2 - 5}
          width={40}
          align="right"
          text={`${Math.round(struct.beamSpacingY)}`}
          fontSize={10}
          fill={COLOR}
          listening={false}
        />
      )
    }
  }

  return elements
}

function drawBoardLines(w, h, spacingPx) {
  if (spacingPx < 4) return null
  const lines = []
  for (let y = spacingPx; y < h; y += spacingPx) {
    lines.push(
      <Line
        key={`bd-${y}`}
        points={[0, y, w, y]}
        stroke="#8b5e34"
        strokeWidth={0.5}
        opacity={0.4}
        listening={false}
      />
    )
  }
  return lines
}

function drawJoistLines(w, h, spacingPx) {
  if (spacingPx < 8) return null
  const lines = []
  for (let x = spacingPx; x < w; x += spacingPx) {
    lines.push(
      <Line
        key={`jo-${x}`}
        points={[x, 0, x, h]}
        stroke="#7a4a22"
        strokeWidth={0.6}
        opacity={0.45}
        dash={[6, 4]}
        listening={false}
      />
    )
  }
  return lines
}

function drawGravelPattern(w, h) {
  const dotSpacing = 22
  const dots = []
  for (let x = 8; x < w; x += dotSpacing) {
    for (let y = 8 + ((x / dotSpacing) % 2) * (dotSpacing / 2); y < h; y += dotSpacing) {
      dots.push(
        <Circle
          key={`gv-${x}-${y}`}
          x={x}
          y={y}
          radius={1.2}
          fill="#7e7165"
          opacity={0.6}
          listening={false}
        />
      )
    }
  }
  return dots
}

function drawGrid(w, h, scale, offsetX, offsetY) {
  let gridMm = 1000
  while (gridMm * scale < 30 && gridMm < 100000) gridMm *= 2
  while (gridMm * scale > 200 && gridMm > 50) gridMm /= 2
  const gridPx = gridMm * scale
  if (gridPx < 12) return null

  const lines = []
  const startX = Math.floor(-offsetX / gridPx) * gridPx + (offsetX % gridPx)
  for (let x = startX; x < w; x += gridPx) {
    lines.push(
      <Line key={`vx${x}`} points={[x, 0, x, h]} stroke="#eee" strokeWidth={1} listening={false} />
    )
  }
  const startY = Math.floor(-offsetY / gridPx) * gridPx + (offsetY % gridPx)
  for (let y = startY; y < h; y += gridPx) {
    lines.push(
      <Line key={`vy${y}`} points={[0, y, w, y]} stroke="#eee" strokeWidth={1} listening={false} />
    )
  }
  return lines
}
