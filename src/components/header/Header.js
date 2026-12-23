import './Header.css'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BsLinkedin } from 'react-icons/bs'
import { FaGithub } from 'react-icons/fa'
import ME from '../../assets/AIGen.webp'
import { resumeUrl } from '../../blog/blogConfig'
import ThemeToggle from '../theme/ThemeToggle'
import { useTheme } from '../../theme/useTheme'

const PINS = [
    { id: 'life', label: 'Work & Life', to: '/work', align: 'left' },
    { id: 'blog', label: 'Blog', to: '/blog', align: 'bottom' },
    { id: 'hi', label: 'Say Hi', to: '/contact', align: 'top' },
    { id: 'about', label: 'About Me', to: '/about', align: 'right' },
]

const DRAG_THRESHOLD = 6
const HERO_DRAG_PADDING = 12

const buildPinOffsets = () =>
    Object.fromEntries(PINS.map((pin) => [pin.id, { x: 0, y: 0 }]))

const clampDragOffset = (startBox, heroRect, originX, originY, x, y) => {
    if (!startBox || !heroRect) return { x, y }

    let dx = x - originX
    let dy = y - originY

    let left = startBox.left + dx
    let top = startBox.top + dy
    let right = startBox.right + dx
    let bottom = startBox.bottom + dy

    const minLeft = heroRect.left + HERO_DRAG_PADDING
    const minTop = heroRect.top + HERO_DRAG_PADDING
    const maxRight = heroRect.right - HERO_DRAG_PADDING
    const maxBottom = heroRect.bottom - HERO_DRAG_PADDING

    if (left < minLeft) dx += minLeft - left
    if (right > maxRight) dx -= right - maxRight
    if (top < minTop) dy += minTop - top
    if (bottom > maxBottom) dy -= bottom - maxBottom

    return { x: originX + dx, y: originY + dy }
}

const centerInHero = (element, heroRect) => {
    const rect = element.getBoundingClientRect()
    return {
        x: rect.left + rect.width / 2 - heroRect.left,
        y: rect.top + rect.height / 2 - heroRect.top,
    }
}

const Header = () => {
    const { theme, toggleTheme } = useTheme()
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
    const [pinOffsets, setPinOffsets] = useState(buildPinOffsets)
    const [isDragging, setIsDragging] = useState(false)
    const [draggingPinId, setDraggingPinId] = useState(null)
    const [canDrag, setCanDrag] = useState(false)
    const dragRef = useRef(null)
    const pinDragRef = useRef(null)
    const pinOffsetsRef = useRef(pinOffsets)
    const blockPinClickRef = useRef(false)
    const heroRef = useRef(null)
    const identityRef = useRef(null)
    const introPanelRef = useRef(null)
    const pinRefs = useRef({})
    const lineNodeRefs = useRef({})
    const dragOffsetRef = useRef(dragOffset)
    const liveDragRef = useRef(false)
    const connectorDragSnapshotRef = useRef(null)
    const connectorSizeRef = useRef({ width: 0, height: 0 })
    const updateConnectorLinesRef = useRef(() => {})
    const [connectorsVisible, setConnectorsVisible] = useState(false)
    const [connectorSize, setConnectorSize] = useState({ width: 0, height: 0 })

    const computeConnectorLines = useCallback(() => {
        const hero = heroRef.current
        const identity = identityRef.current
        if (!hero || !identity) return null

        const isDesktop = window.matchMedia('(min-width: 769px)').matches
        if (!isDesktop) return null

        const heroRect = hero.getBoundingClientRect()
        const from = centerInHero(identity, heroRect)
        const hubs = PINS.map((pin) => {
            const pinEl = pinRefs.current[pin.id]
            const mark = pinEl?.querySelector('.hero__pin-mark')
            if (!mark) return null
            const to = centerInHero(mark, heroRect)
            return {
                id: `main-${pin.id}`,
                x1: from.x,
                y1: from.y,
                x2: to.x,
                y2: to.y,
            }
        }).filter(Boolean)

        return { heroRect, lines: hubs }
    }, [])

    const paintConnectorLines = useCallback((lines) => {
        lines.forEach((line) => {
            const node = lineNodeRefs.current[line.id]
            if (!node) return
            node.setAttribute('x1', String(line.x1))
            node.setAttribute('y1', String(line.y1))
            node.setAttribute('x2', String(line.x2))
            node.setAttribute('y2', String(line.y2))
        })
    }, [])

    const paintLiveConnectors = useCallback(() => {
        const result = computeConnectorLines()
        if (!result) return
        paintConnectorLines(result.lines)
    }, [computeConnectorLines, paintConnectorLines])

    const buildPinEndsMap = useCallback((lines) =>
        Object.fromEntries(
            lines.map((line) => {
                const pinId = line.id.replace(/^main-/, '')
                return [pinId, { x: line.x2, y: line.y2 }]
            }),
        ), [])

    const paintIntroConnectorDrag = useCallback((x, y, snap) => {
        const hx = snap.hub0.x + (x - snap.ox)
        const hy = snap.hub0.y + (y - snap.oy)
        PINS.forEach((pin) => {
            const node = lineNodeRefs.current[`main-${pin.id}`]
            const end = snap.ends[pin.id]
            if (!node || !end) return
            node.setAttribute('x1', String(hx))
            node.setAttribute('y1', String(hy))
            node.setAttribute('x2', String(end.x))
            node.setAttribute('y2', String(end.y))
        })
    }, [])

    const paintPinConnectorDrag = useCallback((x, y, snap) => {
        const ex = snap.end0.x + (x - snap.ox)
        const ey = snap.end0.y + (y - snap.oy)
        const node = lineNodeRefs.current[`main-${snap.pinId}`]
        if (!node) return
        node.setAttribute('x1', String(snap.hub.x))
        node.setAttribute('y1', String(snap.hub.y))
        node.setAttribute('x2', String(ex))
        node.setAttribute('y2', String(ey))
    }, [])

    const ensureIntroConnectorDragSnapshot = useCallback((x, y) => {
        if (connectorDragSnapshotRef.current?.type === 'intro') return
        const result = computeConnectorLines()
        if (!result?.lines.length) return
        const hub0 = { x: result.lines[0].x1, y: result.lines[0].y1 }
        connectorDragSnapshotRef.current = {
            type: 'intro',
            ox: x,
            oy: y,
            hub0,
            ends: buildPinEndsMap(result.lines),
        }
    }, [buildPinEndsMap, computeConnectorLines])

    const ensurePinConnectorDragSnapshot = useCallback((pinId, x, y) => {
        const snap = connectorDragSnapshotRef.current
        if (snap?.type === 'pin' && snap.pinId === pinId) return
        const result = computeConnectorLines()
        if (!result) return
        const line = result.lines.find((entry) => entry.id === `main-${pinId}`)
        if (!line) return
        connectorDragSnapshotRef.current = {
            type: 'pin',
            pinId,
            ox: x,
            oy: y,
            hub: { x: line.x1, y: line.y1 },
            end0: { x: line.x2, y: line.y2 },
        }
    }, [computeConnectorLines])

    const updateConnectorLines = useCallback(() => {
        const result = computeConnectorLines()
        if (!result) {
            connectorSizeRef.current = { width: 0, height: 0 }
            setConnectorsVisible(false)
            setConnectorSize({ width: 0, height: 0 })
            return
        }

        const { heroRect, lines } = result
        const width = Math.round(heroRect.width)
        const height = Math.round(heroRect.height)
        const sizeChanged =
            connectorSizeRef.current.width !== width
            || connectorSizeRef.current.height !== height

        paintConnectorLines(lines)
        setConnectorsVisible(true)

        if (sizeChanged) {
            connectorSizeRef.current = { width, height }
            setConnectorSize({ width: heroRect.width, height: heroRect.height })
        }
    }, [computeConnectorLines, paintConnectorLines])

    updateConnectorLinesRef.current = updateConnectorLines

    useLayoutEffect(() => {
        updateConnectorLines()
    }, [updateConnectorLines, canDrag])

    useLayoutEffect(() => {
        if (!connectorsVisible) return
        paintLiveConnectors()
    }, [connectorsVisible, connectorSize.width, connectorSize.height, paintLiveConnectors])

    useLayoutEffect(() => {
        if (liveDragRef.current) return
        dragOffsetRef.current = dragOffset
        const panel = introPanelRef.current
        if (!panel || !canDrag) return
        panel.style.setProperty('--intro-drag-x', `${dragOffset.x}px`)
        panel.style.setProperty('--intro-drag-y', `${dragOffset.y}px`)
    }, [dragOffset, canDrag])

    useEffect(() => {
        pinOffsetsRef.current = pinOffsets
    }, [pinOffsets])

    useEffect(() => {
        const hero = heroRef.current
        if (!hero) return undefined

        let debounceId = null
        const scheduleLayoutUpdate = () => {
            window.clearTimeout(debounceId)
            debounceId = window.setTimeout(() => {
                updateConnectorLinesRef.current()
            }, 120)
        }

        window.addEventListener('resize', scheduleLayoutUpdate, { passive: true })

        let observer = null
        if (typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(scheduleLayoutUpdate)
            observer.observe(hero)
        }

        const onAnimationEnd = (event) => {
            if (event.animationName === 'hero-pin-in' || event.animationName === 'hero-rise') {
                updateConnectorLinesRef.current()
            }
        }
        hero.addEventListener('animationend', onAnimationEnd)

        return () => {
            window.removeEventListener('resize', scheduleLayoutUpdate)
            observer?.disconnect()
            hero.removeEventListener('animationend', onAnimationEnd)
            window.clearTimeout(debounceId)
        }
    }, [])

    useEffect(() => {
        const mq = window.matchMedia('(min-width: 769px)')
        const sync = () => setCanDrag(mq.matches)
        sync()
        mq.addEventListener('change', sync)
        return () => mq.removeEventListener('change', sync)
    }, [])

    const applyIntroDrag = useCallback((x, y) => {
        const panel = introPanelRef.current
        if (!panel) return
        panel.style.transform = `translate3d(${x}px, ${y}px, 0)`
        dragOffsetRef.current = { x, y }
        ensureIntroConnectorDragSnapshot(x, y)
        const snap = connectorDragSnapshotRef.current
        if (snap?.type === 'intro') {
            paintIntroConnectorDrag(x, y, snap)
        } else {
            paintLiveConnectors()
        }
    }, [
        ensureIntroConnectorDragSnapshot,
        paintIntroConnectorDrag,
        paintLiveConnectors,
    ])

    const handlePointerDown = useCallback((event) => {
        if (!canDrag || event.button !== 0) return
        if (event.target.closest('a, button')) return

        const origin = dragOffsetRef.current
        const panel = introPanelRef.current
        dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: origin.x,
            originY: origin.y,
            startBox: panel?.getBoundingClientRect() ?? null,
            active: false,
        }
        event.currentTarget.setPointerCapture(event.pointerId)
    }, [canDrag])

    const handlePointerMove = useCallback((event) => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return

        const deltaX = event.clientX - drag.startX
        const deltaY = event.clientY - drag.startY

        let x = drag.originX + deltaX
        let y = drag.originY + deltaY
        const hero = heroRef.current
        if (hero && drag.startBox) {
            ({ x, y } = clampDragOffset(
                drag.startBox,
                hero.getBoundingClientRect(),
                drag.originX,
                drag.originY,
                x,
                y,
            ))
        }

        if (!drag.active) {
            if (Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return
            drag.active = true
            liveDragRef.current = true
            const panel = introPanelRef.current
            drag.startBox = panel?.getBoundingClientRect() ?? drag.startBox
            applyIntroDrag(x, y)
            setIsDragging(true)
            return
        }

        applyIntroDrag(x, y)
    }, [applyIntroDrag])

    const endDrag = useCallback((event) => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return

        const panel = introPanelRef.current
        const { x, y } = dragOffsetRef.current
        if (panel) {
            panel.style.removeProperty('transform')
            panel.style.setProperty('--intro-drag-x', `${x}px`)
            panel.style.setProperty('--intro-drag-y', `${y}px`)
        }

        liveDragRef.current = false
        connectorDragSnapshotRef.current = null
        dragRef.current = null
        setIsDragging(false)
        setDragOffset({ x, y })
        updateConnectorLines()
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }
    }, [updateConnectorLines])

    const handlePinPointerDown = useCallback((pinId, event) => {
        if (!canDrag || event.button !== 0) return

        const origin = pinOffsetsRef.current[pinId] ?? { x: 0, y: 0 }
        const pinEl = pinRefs.current[pinId]
        pinDragRef.current = {
            pinId,
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: origin.x,
            originY: origin.y,
            startBox: pinEl?.getBoundingClientRect() ?? null,
            active: false,
        }
        blockPinClickRef.current = false
        event.currentTarget.setPointerCapture(event.pointerId)
    }, [canDrag])

    const applyPinDrag = useCallback((pinId, x, y) => {
        const pinEl = pinRefs.current[pinId]
        if (!pinEl) return
        pinEl.style.transform = `translate3d(${x}px, ${y}px, 0)`
        pinOffsetsRef.current[pinId] = { x, y }
        ensurePinConnectorDragSnapshot(pinId, x, y)
        const snap = connectorDragSnapshotRef.current
        if (snap?.type === 'pin' && snap.pinId === pinId) {
            paintPinConnectorDrag(x, y, snap)
        } else {
            paintLiveConnectors()
        }
    }, [
        ensurePinConnectorDragSnapshot,
        paintPinConnectorDrag,
        paintLiveConnectors,
    ])

    const handlePinPointerMove = useCallback((event) => {
        const drag = pinDragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return

        const deltaX = event.clientX - drag.startX
        const deltaY = event.clientY - drag.startY

        let x = drag.originX + deltaX
        let y = drag.originY + deltaY
        const hero = heroRef.current
        if (hero && drag.startBox) {
            ({ x, y } = clampDragOffset(
                drag.startBox,
                hero.getBoundingClientRect(),
                drag.originX,
                drag.originY,
                x,
                y,
            ))
        }

        if (!drag.active) {
            if (Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return
            drag.active = true
            liveDragRef.current = true
            const pinEl = pinRefs.current[drag.pinId]
            drag.startBox = pinEl?.getBoundingClientRect() ?? drag.startBox
            applyPinDrag(drag.pinId, x, y)
            setDraggingPinId(drag.pinId)
            return
        }

        applyPinDrag(drag.pinId, x, y)
    }, [applyPinDrag])

    const endPinDrag = useCallback((event) => {
        const drag = pinDragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return

        if (drag.active) {
            blockPinClickRef.current = true
        }

        const pinId = drag.pinId
        const pinEl = pinRefs.current[pinId]
        const { x, y } = pinOffsetsRef.current[pinId] ?? { x: 0, y: 0 }
        if (pinEl) {
            pinEl.style.setProperty('--drag-x', `${x}px`)
            pinEl.style.setProperty('--drag-y', `${y}px`)
            pinEl.style.removeProperty('transform')
        }

        liveDragRef.current = false
        connectorDragSnapshotRef.current = null
        pinDragRef.current = null
        setDraggingPinId(null)
        setPinOffsets({ ...pinOffsetsRef.current })
        updateConnectorLines()
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }
    }, [updateConnectorLines])

    const handlePinClick = useCallback((event) => {
        if (blockPinClickRef.current) {
            event.preventDefault()
            blockPinClickRef.current = false
        }
    }, [])

    return (
        <header className="hero" ref={heroRef}>
            <img
                className="hero__photo"
                src={ME}
                alt="Vatsal Verma working at a laptop with a motorcycle outside the window"
                width={2513}
                height={1413}
                fetchPriority="high"
                decoding="async"
                onLoad={() => updateConnectorLinesRef.current()}
            />
            {connectorsVisible && connectorSize.width > 0 && (
                <svg
                    className="hero__connectors"
                    aria-hidden
                    width={connectorSize.width}
                    height={connectorSize.height}
                    viewBox={`0 0 ${connectorSize.width} ${connectorSize.height}`}
                >
                    {PINS.map((pin) => (
                        <line
                            key={`main-${pin.id}`}
                            ref={(node) => {
                                const key = `main-${pin.id}`
                                if (node) lineNodeRefs.current[key] = node
                                else delete lineNodeRefs.current[key]
                            }}
                        />
                    ))}
                </svg>
            )}
            <div
                className={`hero__intro${canDrag ? ' hero__intro--draggable' : ''}${isDragging ? ' is-dragging' : ''}`}
            >
                <div
                    ref={introPanelRef}
                    className="hero__intro-panel"
                    style={
                        canDrag && !isDragging
                            ? {
                                '--intro-drag-x': `${dragOffset.x}px`,
                                '--intro-drag-y': `${dragOffset.y}px`,
                            }
                            : undefined
                    }
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    role={canDrag ? 'group' : undefined}
                    aria-label={canDrag ? 'Intro card — drag to move' : undefined}
                >
                    <div className="hero__identity" ref={identityRef}>
                        <div className="hero__identity-top">
                            <p className="hero__hello">Hello, I am</p>
                            {canDrag && (
                                <span
                                    className="hero__drag-cue"
                                    aria-hidden="true"
                                    title="Drag to move"
                                >
                                    <svg viewBox="0 0 12 16">
                                        <circle cx="3.5" cy="3.5" r="1.15" />
                                        <circle cx="8.5" cy="3.5" r="1.15" />
                                        <circle cx="3.5" cy="8" r="1.15" />
                                        <circle cx="8.5" cy="8" r="1.15" />
                                        <circle cx="3.5" cy="12.5" r="1.15" />
                                        <circle cx="8.5" cy="12.5" r="1.15" />
                                    </svg>
                                </span>
                            )}
                        </div>
                        <h1 className="hero__name">
                            Vatsal <span>Verma</span>
                        </h1>
                        <p className="hero__roles">
                            Software engineer who rides, takes photos, and watches film.
                        </p>
                        <div className="hero__actions">
                            <a
                                className="hero__resume"
                                href={resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <span>Resume</span>
                                <svg viewBox="0 0 16 16" aria-hidden="true">
                                    <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
                                </svg>
                            </a>
                            <div className="hero__socials" aria-label="Primary profiles">
                                <a
                                    className="hero__social"
                                    href="https://github.com/vatsal259"
                                    target="_blank"
                                    rel="noopener noreferrer me"
                                    aria-label="GitHub"
                                    title="GitHub"
                                >
                                    <FaGithub />
                                </a>
                                <a
                                    className="hero__social"
                                    href="https://www.linkedin.com/in/vatsalverma999/"
                                    target="_blank"
                                    rel="noopener noreferrer me"
                                    aria-label="LinkedIn"
                                    title="LinkedIn"
                                >
                                    <BsLinkedin />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <nav
                className={`hero__map${canDrag ? ' hero__map--draggable' : ''}`}
                aria-label="Primary"
            >
                {PINS.map(({ id, label, to, align }) => {
                    const dragPin = draggingPinId === id
                    const offset = dragPin ? pinOffsetsRef.current[id] : pinOffsets[id]
                    return (
                    <Link
                        key={id}
                        ref={(node) => {
                            if (node) pinRefs.current[id] = node
                        }}
                        to={to}
                        className={`hero__pin hero__pin--${id} hero__pin--${align}${dragPin ? ' is-dragging' : ''}`}
                        style={
                            dragPin
                                ? undefined
                                : {
                                    '--drag-x': `${offset.x}px`,
                                    '--drag-y': `${offset.y}px`,
                                  }
                        }
                        onPointerDown={(event) => handlePinPointerDown(id, event)}
                        onPointerMove={handlePinPointerMove}
                        onPointerUp={endPinDrag}
                        onPointerCancel={endPinDrag}
                        onClick={handlePinClick}
                        draggable={false}
                        title={canDrag ? `${label} — drag to move` : undefined}
                    >
                        <span className="hero__pin-mark" aria-hidden="true" />
                        <span className="hero__pin-label">{label}</span>
                    </Link>
                    )
                })}
            </nav>
            <a
                className="hero__scroll-cue"
                href="#home-overview"
                aria-label="Scroll to overview"
            >
                <span>Scroll</span>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M4 6.5 8 10.5 12 6.5" />
                </svg>
            </a>
            <ThemeToggle
                theme={theme}
                onToggle={toggleTheme}
                className="hero__theme"
            />
        </header>
    )
}

export default Header