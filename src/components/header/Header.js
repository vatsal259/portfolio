import './Header.css'
import { Link } from 'react-router-dom'
import { resumeUrl } from '../../blog/blogConfig'
import { FOOTER_SOCIALS } from '../footer/Footer'

const PAGE_LINKS = [
    { label: 'About', to: '/about' },
    { label: 'Works', to: '/work' },
    { label: 'Blogs', to: '/blog' },
    { label: 'Contact', to: '/contact' },
]

const Header = () => {
    return (
        <header className="hero">
            <svg className="hero__grain-defs" aria-hidden="true" focusable="false">
                <defs>
                    <filter
                        id="hero-name-grain"
                        x="0%"
                        y="0%"
                        width="100%"
                        height="100%"
                        colorInterpolationFilters="sRGB"
                    >
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.72"
                            numOctaves="3"
                            seed="5"
                            result="noise"
                        />
                        <feColorMatrix
                            in="noise"
                            type="matrix"
                            values="0 0 0 0 1
                                    0 0 0 0 1
                                    0 0 0 0 1
                                    1.8 0 0 0 -0.08"
                            result="grainMask"
                        />
                        <feComposite
                            in="SourceGraphic"
                            in2="grainMask"
                            operator="in"
                        />
                    </filter>
                </defs>
            </svg>
            <div className="container hero__wrap">
                <p className="hero__hello">Hello, I am</p>
                <h1 className="hero__name">Vatsal Verma</h1>

                <nav className="hero__nav" aria-label="Main sections">
                    <a
                        href={resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hero__nav-link hero__nav-link--resume"
                    >
                        Resume
                    </a>
                    {PAGE_LINKS.map((item) => (
                        <Link key={item.to} to={item.to} className="hero__nav-link">
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="hero__socials" aria-label="Social links">
                    {FOOTER_SOCIALS.map((item) => (
                        <a
                            key={item.label}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer me"
                            aria-label={item.label}
                            title={item.label}
                            className="hero__social"
                        >
                            {item.icon}
                        </a>
                    ))}
                </div>
            </div>
        </header>
    )
}

export default Header
