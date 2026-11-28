import './Header.css'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ME from '../../assets/AIGen.png'
import { resumeUrl } from '../../blog/blogConfig'
import ThemeToggle from '../theme/ThemeToggle'
import { useTheme } from '../../theme/useTheme'

const PINS = [
    { id: 'life', label: 'Work & Life', to: '/work', x: '24%', y: '59.8%', align: 'left' },
    { id: 'blog', label: 'Blog', to: '/blog', x: '46.5%', y: '79.5%', align: 'bottom' },
    { id: 'hi', label: 'Say Hi', to: '/contact', x: '75.5%', y: '16%', align: 'top' },
    { id: 'about', label: 'About Me', to: '/about', x: '82.5%', y: '43.5%', align: 'right' },
]

const DRAG_THRESHOLD = 6

const buildPinOffsets = () =>
    Object.fromEntries(PINS.map((pin) => [pin.id, { x: 0, y: 0 }]))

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
    const connectorRafRef = useRef(null)
    const dragOffsetRef = useRef(dragOffset)
    const liveDragRef = useRef(false)
    const [connectorLines, setConnectorLines] = useState([])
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

    const updateConnectorLines = useCallback(
        (options = {}) => {
            const result = computeConnectorLines()
            if (!result) {
                setConnectorLines([])
                return
            }

            const { heroRect, lines } = result

            if (liveDragRef.current && !options.commit) {
                paintConnectorLines(lines)
                return
            }

            setConnectorSize({ width: heroRect.width, height: heroRect.height })
            setConnectorLines(lines)
        },
        [computeConnectorLines, paintConnectorLines],
    )

    const scheduleConnectorUpdate = useCallback(() => {
        if (connectorRafRef.current != null) return
        connectorRafRef.current = requestAnimationFrame(() => {
            connectorRafRef.current = null
            updateConnectorLines()
        })
    }, [updateConnectorLines])

    useLayoutEffect(() => {
        updateConnectorLines({ commit: true })
    }, [updateConnectorLines, canDrag])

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
        const onResize = () => updateConnectorLines()
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
    }, [updateConnectorLines])

    useEffect(() => {
        const hero = heroRef.current
        if (!hero) return undefined

        const onMotionEnd = (event) => {
            if (event.target.closest?.('.hero__pin, .hero__intro-panel')) {
                updateConnectorLines()
            }
        }

        hero.addEventListener('animationend', onMotionEnd)
        hero.addEventListener('transitionend', onMotionEnd)
        return () => {
            hero.removeEventListener('animationend', onMotionEnd)
            hero.removeEventListener('transitionend', onMotionEnd)
        }
    }, [updateConnectorLines])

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
        panel.style.setProperty('--intro-drag-x', `${x}px`)
        panel.style.setProperty('--intro-drag-y', `${y}px`)
        dragOffsetRef.current = { x, y }
        scheduleConnectorUpdate()
    }, [scheduleConnectorUpdate])

    const handlePointerDown = useCallback((event) => {
        if (!canDrag || event.button !== 0) return
        if (event.target.closest('.hero__resume')) return

        const origin = dragOffsetRef.current
        dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: origin.x,
            originY: origin.y,
            active: false,
        }
        event.currentTarget.setPointerCapture(event.pointerId)
    }, [canDrag])

    const handlePointerMove = useCallback((event) => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return

        const deltaX = event.clientX - drag.startX
        const deltaY = event.clientY - drag.startY

        const x = drag.originX + deltaX
        const y = drag.originY + deltaY

        if (!drag.active) {
            if (Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return
            drag.active = true
            liveDragRef.current = true
            applyIntroDrag(x, y)
            setIsDragging(true)
            return
        }

        applyIntroDrag(x, y)
    }, [applyIntroDrag])

    const endDrag = useCallback((event) => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return

        liveDragRef.current = false
        dragRef.current = null
        setIsDragging(false)
        setDragOffset(dragOffsetRef.current)
        updateConnectorLines({ commit: true })
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }
    }, [updateConnectorLines])

    const handlePinPointerDown = useCallback((pinId, event) => {
        if (!canDrag || event.button !== 0) return

        const origin = pinOffsetsRef.current[pinId] ?? { x: 0, y: 0 }
        pinDragRef.current = {
            pinId,
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: origin.x,
            originY: origin.y,
            active: false,
        }
        blockPinClickRef.current = false
        event.currentTarget.setPointerCapture(event.pointerId)
    }, [canDrag])

    const applyPinDrag = useCallback((pinId, x, y) => {
        const pinEl = pinRefs.current[pinId]
        if (!pinEl) return
        pinEl.style.setProperty('--drag-x', `${x}px`)
        pinEl.style.setProperty('--drag-y', `${y}px`)
        pinOffsetsRef.current = {
            ...pinOffsetsRef.current,
            [pinId]: { x, y },
        }
        scheduleConnectorUpdate()
    }, [scheduleConnectorUpdate])

    const handlePinPointerMove = useCallback((event) => {
        const drag = pinDragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return

        const deltaX = event.clientX - drag.startX
        const deltaY = event.clientY - drag.startY

        const x = drag.originX + deltaX
        const y = drag.originY + deltaY

        if (!drag.active) {
            if (Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return
            drag.active = true
            liveDragRef.current = true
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

        liveDragRef.current = false
        pinDragRef.current = null
        setDraggingPinId(null)
        setPinOffsets({ ...pinOffsetsRef.current })
        updateConnectorLines({ commit: true })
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
                alt="Vatsal at a laptop, motorcycle outside the window"
                onLoad={updateConnectorLines}
            />
            {connectorSize.width > 0 && connectorLines.length > 0 && (
                <svg
                    className="hero__connectors"
                    aria-hidden
                    width={connectorSize.width}
                    height={connectorSize.height}
                    viewBox={`0 0 ${connectorSize.width} ${connectorSize.height}`}
                >
                    {connectorLines.map((line) => (
                        <line
                            key={line.id}
                            ref={(node) => {
                                if (node) lineNodeRefs.current[line.id] = node
                                else delete lineNodeRefs.current[line.id]
                            }}
                            x1={line.x1}
                            y1={line.y1}
                            x2={line.x2}
                            y2={line.y2}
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
                        canDrag
                            ? {
                                '--intro-drag-x': `${(isDragging ? dragOffsetRef.current.x : dragOffset.x)}px`,
                                '--intro-drag-y': `${(isDragging ? dragOffsetRef.current.y : dragOffset.y)}px`,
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
                        <p className="hero__hello">Hello, I am</p>
                        <h1 className="hero__name">
                            Vatsal <span>Verma</span>
                        </h1>
                        <p className="hero__roles">
                            Software engineer who rides, takes photos, and watches film.
                        </p>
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
                    </div>
                </div>
            </div>
            <nav
                className={`hero__map${canDrag ? ' hero__map--draggable' : ''}`}
                aria-label="Primary"
            >
                {PINS.map(({ id, label, to, x, y, align }) => {
                    const dragPin = draggingPinId === id
                    const offset = dragPin ? pinOffsetsRef.current[id] : pinOffsets[id]
                    return (
                    <Link
                        key={id}
                        ref={(node) => {
                            if (node) pinRefs.current[id] = node
                        }}
                        to={to}
                        className={`hero__pin hero__pin--${align}${dragPin ? ' is-dragging' : ''}`}
                        style={{
                            '--x': x,
                            '--y': y,
                            '--drag-x': `${offset.x}px`,
                            '--drag-y': `${offset.y}px`,
                        }}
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
            <ThemeToggle
                theme={theme}
                onToggle={toggleTheme}
                className="hero__theme"
            />
        </header>
    )
}

export default Header