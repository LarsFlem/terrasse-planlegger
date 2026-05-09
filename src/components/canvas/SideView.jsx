import { useEffect, useRef, useState } from 'react'
import { Stage, Layer, Rect, Text, Line, Group } from 'react-konva'
import { useProjectStore } from '../../store/projectStore.js'
import { terrainColor } from './canvasHelpers.js'
import { FOUNDATIONS } from '../../domain/foundations.js'
import { BOARD_DIMENSIONS } from '../../domain/boards.js'
import { JOIST_DIMENSIONS } from '../../domain/joists.js'

const ZOOM_FACTOR = 1.15
const MIN_ZOOM_REL = 0.5
const MAX_ZOOM_REL = 30

export default function SideView() {
  const containerRef = useRef(null)
  const stageRef = useRef(null)
  const [size, setSize] = useState({ w: 600, h: 300 })

  const sections = useProjectStore((s) => s.project.sections)
  const selectedId = useProjectStore((s) => s.selectedSectionId)

  const [view, setView] = useState({ zoom: 1, pan: { x: 0, y: 0 } })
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

  const orderedSections = [...sections].sort((a, b) => a.position.x - b.position.x)
  const totalLengthMm = orderedSections.length > 0
    ? Math.max(...orderedSections.map((s) => s.position.x + s.length)) -
      Math.min(...orderedSections.map((s) => s.position.x))
    : 4000
  const minX = orderedSections.length > 0
    ? Math.min(...orderedSections.map((s) => s.position.x))
    : 0
  const maxHeightMm = Math.max(800, ...orderedSections.map((s) => s.height + 400))

  const padding = 50
  const fitScaleX = (size.w - padding * 2) / totalLengthMm
  const fitScaleY = (size.h - padding * 2) / maxHeightMm
  const fitScale = Math.min(fitScaleX, fitScaleY) * 0.9
  const scale = fitScale * view.zoom
  const groundY = size.h - padding + view.pan.y
  const baseX = padding + view.pan.x

  function handleWheel(e) {
    e.evt.preventDefault()
    const factor = e.evt.deltaY > 0 ? 1 / ZOOM_FACTOR : ZOOM_FACTOR
    const newZoom = Math.max(MIN_ZOOM_REL, Math.min(MAX_ZOOM_REL, view.zoom * factor))
    const stage = stageRef.current
    const pointer = stage?.getPointerPosition()
    if (!pointer) {
      setView({ ...view, zoom: newZoom })
      return
    }
    const wx = (pointer.x - baseX) / scale
    const wy = (groundY - pointer.y) / scale
    const newScale = fitScale * newZoom
    const newPanX = pointer.x - wx * newScale - padding
    const newPanY = pointer.y + wy * newScale - (size.h - padding)
    setView({ zoom: newZoom, pan: { x: newPanX, y: newPanY } })
  }

  function handleMouseDown(e) {
    if (e.target === e.target.getStage()) {
      isPanning.current = true
      setIsPanningCursor(true)
      panStart.current = {
        clientX: e.evt.clientX,
        clientY: e.evt.clientY,
        panX: view.pan.x,
        panY: view.pan.y
      }
    }
  }

  function handleMouseMove(e) {
    if (!isPanning.current) return
    const dx = e.evt.clientX - panStart.current.clientX
    const dy = e.evt.clientY - panStart.current.clientY
    setView({
      ...view,
      pan: {
        x: panStart.current.panX + dx,
        y: panStart.current.panY + dy
      }
    })
  }

  function handleMouseUp() {
    isPanning.current = false
    setIsPanningCursor(false)
  }

  function resetView() {
    setView({ zoom: 1, pan: { x: 0, y: 0 } })
  }

  function zoomBy(factor) {
    const newZoom = Math.max(MIN_ZOOM_REL, Math.min(MAX_ZOOM_REL, view.zoom * factor))
    setView({ ...view, zoom: newZoom })
  }

  const zoomPct = Math.round(view.zoom * 100)
  const isCustomView = view.zoom !== 1 || view.pan.x !== 0 || view.pan.y !== 0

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
        id="sideview-stage"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <Layer>
          <Line
            points={[0, groundY, size.w, groundY]}
            stroke="#999"
            strokeWidth={1}
            dash={[2, 4]}
            listening={false}
          />

          {orderedSections.map((section) => {
            const slopeRise = section.length * (section.slopePercent / 100)
            const startX = baseX + (section.position.x - minX) * scale
            const endX = startX + section.length * scale
            return (
              <Line
                key={`gnd-${section.id}`}
                points={[startX, groundY, endX, groundY + slopeRise * scale]}
                stroke={terrainColor(section.terrain)}
                strokeWidth={4}
                listening={false}
              />
            )
          })}

          {orderedSections.map((section) => {
            const isSelected = section.id === selectedId
            const board = BOARD_DIMENSIONS[section.boardDimension]
            const joist = JOIST_DIMENSIONS[section.joistDimension]
            const foundation = FOUNDATIONS[section.foundation]
            if (!board || !joist || !foundation) return null

            const x = baseX + (section.position.x - minX) * scale
            const w = section.length * scale
            const deckTopY = groundY - section.height * scale
            const boardThicknessPx = Math.max(2, board.thicknessMm * scale)
            const joistHeightPx = Math.max(3, joist.heightMm * scale)
            const fndDepthPx = foundation.typicalDepthMm * scale

            return (
              <Group key={section.id} listening={false}>
                <Rect
                  x={x}
                  y={deckTopY}
                  width={w}
                  height={boardThicknessPx}
                  fill="#a86b3c"
                  stroke={isSelected ? '#3b1e0e' : '#5a3819'}
                  strokeWidth={isSelected ? 1.5 : 0.5}
                />
                <Rect
                  x={x}
                  y={deckTopY + boardThicknessPx}
                  width={w}
                  height={joistHeightPx}
                  fill="#d6a878"
                  stroke="#7a4a22"
                  strokeWidth={0.5}
                />
                {drawFoundationsSide(
                  x,
                  w,
                  deckTopY + boardThicknessPx + joistHeightPx,
                  groundY,
                  fndDepthPx,
                  foundation,
                  section.length,
                  scale
                )}
                <Text
                  x={x + 4}
                  y={deckTopY - 16}
                  text={`${section.name} · h=${section.height}mm`}
                  fontSize={11}
                  fontStyle={isSelected ? 'bold' : 'normal'}
                  fill="#2a2a2a"
                />
              </Group>
            )
          })}

          <Text x={10} y={size.h - 16} text="grunnlinje" fontSize={10} fill="#999" listening={false} />
        </Layer>
      </Stage>

      <div className="canvas-zoom-controls">
        <button onClick={() => zoomBy(1 / ZOOM_FACTOR)} title="Zoom ut">−</button>
        <button
          onClick={resetView}
          title={isCustomView ? 'Tilbakestill' : 'Tilpasset visning'}
          className={isCustomView ? 'reset-active' : ''}
        >
          {zoomPct}%
        </button>
        <button onClick={() => zoomBy(ZOOM_FACTOR)} title="Zoom inn">+</button>
      </div>
    </div>
  )
}

function drawFoundationsSide(x, totalW, topY, groundY, depthPx, foundation, sectionLengthMm, scale) {
  if (foundation.type === 'no_separate_supports') {
    return (
      <Rect
        x={x}
        y={groundY - 2}
        width={totalW}
        height={Math.max(6, depthPx + 2)}
        fill="#7e7165"
        opacity={0.6}
      />
    )
  }
  if (foundation.type === 'continuous_strip') {
    return (
      <Rect
        x={x}
        y={topY}
        width={totalW}
        height={groundY - topY + depthPx}
        fill="#9e9e9e"
        stroke="#555"
        strokeWidth={0.5}
      />
    )
  }
  const numFnd = Math.ceil(sectionLengthMm / foundation.maxSpacingMm) + 1
  const elements = []
  for (let i = 0; i < numFnd; i++) {
    const cx = x + (i / (numFnd - 1 || 1)) * totalW
    const fndW = Math.max(8, 100 * scale)
    elements.push(
      <Rect
        key={`fnd-${i}`}
        x={cx - fndW / 2}
        y={topY}
        width={fndW}
        height={groundY - topY + depthPx}
        fill="#9e9e9e"
        stroke="#222"
        strokeWidth={0.5}
      />
    )
  }
  return elements
}
