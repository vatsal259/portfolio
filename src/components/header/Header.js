import './Header.css'
import { Link } from 'react-router-dom'
import ME from '../../assets/AIGen.png'
import { resumeUrl } from '../../blog/blogConfig'
import ThemeToggle from '../theme/ThemeToggle'
import { useTheme } from '../../theme/useTheme'

const PINS = [
    { id: 'about', label: 'About Me', to: '/about', x: '84%', y: '58%', mx: '80%', my: '64%', side: 'left' },
    { id: 'life', label: 'Work & Life', to: '/work', x: '46%', y: '32%', mx: '42%', my: '30%', side: 'left' },
    { id: 'blog', label: 'Blog', to: '/blog', x: '18%', y: '66%', mx: '16%', my: '78%', side: 'right' },
    { id: 'hi', label: 'Say Hi', to: '/contact', x: '66%', y: '71%', mx: '52%', my: '70%', side: 'left' },
]

const Header = () => {
    const { theme, toggleTheme } = useTheme()

    return (
        <header className="hero">
            <img
                className="hero__photo"
                src={ME}
                alt="Vatsal at a laptop, motorcycle outside the window"
            />
            <div className="hero__intro">
                <div className="hero__identity">
                    <h1 className="hero__name">
                        Vatsal <span>Verma</span>
                    </h1>
                    <p className="hero__roles">
                        I am a software engineer who rides, takes photos, and watches film.
                    </p>
                </div>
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
            <nav className="hero__map" aria-label="Primary">
                {PINS.map(({ id, label, to, x, y, mx, my, side }) => (
                    <Link
                        key={id}
                        to={to}
                        className={`hero__pin hero__pin--${side}`}
                        style={{ '--x': x, '--y': y, '--mx': mx, '--my': my }}
                    >
                        <span className="hero__pin-mark" aria-hidden="true" />
                        <span className="hero__pin-label">{label}</span>
                    </Link>
                ))}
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
