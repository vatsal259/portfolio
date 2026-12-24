/* eslint-disable jsx-a11y/anchor-is-valid */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';
import { BsInstagram, BsLinkedin } from 'react-icons/bs';
import { FaBehance, FaGithub, FaYoutube } from 'react-icons/fa';
import { RiTwitterXFill } from 'react-icons/ri';
import { SiLeetcode } from 'react-icons/si';
import { resumeUrl } from '../../blog/blogConfig';
import { LEETCODE_PROFILE_URL } from '../../seo/siteConfig';
import {
  EASTER_EGGS,
  canAccessBeyond,
  markEggFound,
} from '../../easterEggs/easterEggs';
import { pickRandomFact } from '../../easterEggs/easterFacts';

const FOOTER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Works', to: '/work' },
  { label: 'Blogs', to: '/blog' },
  { label: 'Resume', href: resumeUrl },
  { label: 'Contact', to: '/contact' },
];

export const FOOTER_SOCIALS = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/vatsalverma999/',
    icon: <BsLinkedin />,
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com/vatsalastav',
    icon: <BsInstagram />,
  },
  {
    label: 'Behance',
    href: 'https://www.behance.net/vatsalverma',
    icon: <FaBehance />,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/vatsal259',
    icon: <FaGithub />,
  },
  {
    label: 'LeetCode',
    href: LEETCODE_PROFILE_URL,
    icon: <SiLeetcode />,
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@walkinthecraziestway',
    icon: <FaYoutube />,
  },
  {
    label: 'X',
    href: 'https://x.com/ellipsecircle',
    icon: <RiTwitterXFill />,
  },
];

const Footer = ({ compact = false }) => {
  const [open, setOpen] = useState(false);
  const [fact, setFact] = useState(() => pickRandomFact());
  const [beyondUnlocked, setBeyondUnlocked] = useState(() => canAccessBeyond());

  useEffect(() => {
    const sync = () => {
      setBeyondUnlocked(canAccessBeyond());
    };

    sync();
    window.addEventListener('easter-egg-found', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('easter-egg-found', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleEgg = () => {
    setOpen((wasOpen) => {
      if (!wasOpen) {
        setFact(pickRandomFact());
        markEggFound(EASTER_EGGS.caffeine);
      }
      return !wasOpen;
    });
  };
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <footer className={compact ? 'footer--compact' : undefined}>
      {!compact && (
        <>
          <div className="footer__brand">
            <Link to="/" className="footer__name">
              Vatsal Verma
            </Link>
            <p className="footer__tagline">Code · Rides · Frames · Notes</p>
          </div>

          <div className="footer__links">
            {FOOTER_LINKS.map((item) => {
              if (item.to) {
                return (
                  <Link to={item.to} key={item.label}>
                    {item.label}
                  </Link>
                );
              }

              const isExternal = /^https?:/i.test(item.href);
              return (
                <a
                  key={item.label}
                  href={item.href}
                  {...(isExternal
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  {item.label}
                </a>
              );
            })}
            <Link
              to="/beyond"
              className={`footer__beyond${beyondUnlocked ? ' is-unlocked' : ''}`}
            >
              Beyond
            </Link>
          </div>

          <p className="footer__message">
            One place for what I build and what keeps me alive outside work.
          </p>
        </>
      )}

      {!compact && (
        <div className="footer__socials">
          <div className="footer__social-strip">
            {FOOTER_SOCIALS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer me"
                aria-label={item.label}
                className="footer__social-pill"
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>
      )}

      <div
        className={`footer__easter${open ? ' is-open' : ''}`}
        role="region"
        aria-label="Footer surprise"
        aria-hidden={!open}
      >
        <div className="footer__easter-inner">
          <p className="footer__easter-label">What you found</p>
          <p className="footer__easter-congrats">
            Congratulations, you found the easter egg.
          </p>
          <p className="footer__easter-label footer__easter-label--fact">
            Random fact
          </p>
          <p className="footer__easter-fact">{fact}</p>
          <p className="footer__easter-hint">
            {beyondUnlocked ? (
              <>
                Beyond is unlocked.{' '}
                <Link to="/beyond" className="footer__easter-link">
                  step inside →
                </Link>
              </>
            ) : (
              <>
                P.S. Two keys unlock{' '}
                <Link to="/beyond" className="footer__easter-link">
                  Beyond
                </Link>
                : pull a pinned ribbon on{' '}
                <Link to="/blog" className="footer__easter-link">
                  Blog
                </Link>
                , and knock three times on the Hunter on{' '}
                <Link to="/about" className="footer__easter-link">
                  About
                </Link>
                .
              </>
            )}
          </p>
          <button
            type="button"
            className="footer__easter-refresh"
            onClick={() => setFact(pickRandomFact())}
          >
            Another fact
          </button>
        </div>
      </div>

      {compact ? (
        <div className="footer__compact-bar">
          <Link
            to="/beyond"
            className={`footer__beyond${beyondUnlocked ? ' is-unlocked' : ''}`}
          >
            Beyond
          </Link>
          <button
            type="button"
            className="footer__copyright footer__easter-trigger"
            onClick={toggleEgg}
            aria-expanded={open}
            aria-label="Assembled with love, caffeine, and questionable CSS by Vatsal"
          >
            Assembled with ❤️, caffeine, and questionable CSS by Vatsal
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="footer__copyright footer__easter-trigger"
          onClick={toggleEgg}
          aria-expanded={open}
          aria-label="Assembled with love, caffeine, and questionable CSS by Vatsal"
        >
          Assembled with ❤️, caffeine, and questionable CSS by Vatsal
        </button>
      )}
    </footer>
  );
};

export default Footer;
