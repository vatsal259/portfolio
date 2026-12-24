import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SectionPage from './SectionPage';
import Seo from '../components/seo/Seo';
import {
  EASTER_EGGS,
  canAccessBeyond,
  foundBeyondKeyCount,
  isEggFound,
} from '../easterEggs/easterEggs';
import './BeyondPage.css';

const QUOTE = {
  text: "Loyalty is a two-way street. If I'm asking for it from you, then you're getting it from me.",
  attribution: 'Harvey Specter, Suits',
};

const CHAPTERS = [
  {
    label: 'Life',
    title: 'How I hold my life',
    body: [
      'I am a software engineer, but that is only one room in the house. I ride. I take photographs. I care about craft in code, on the road, through a lens. This site exists because I needed one place for all of it: what I build at work, and what keeps me alive outside of it.',
      'I do not want to be flattened into a résumé. Code, rides, frames, notes that mix is closer to who I am than any job title. So I built this myself. No template. Just my life, held in one URL.',
    ],
  },
  {
    label: 'Curiosity',
    title: 'A small habit of mine',
    body: [
      'I like hiding little things for people who look closely. In college I made a Figma UI treatise and tucked a surprise behind a ribbon you had to pull. Same idea lives on the blog bookmark here. Curiosity is part of how I move through the world I notice details, and I leave a few for whoever notices back.',
    ],
  },
  {
    label: 'Film',
    title: 'Cinema',
    body: [
      'Film is a big part of who I am, even though I barely mention it on the homepage. Growing up, movies were never just something playing in the background they were how I spent evenings, how I discovered other worlds, and how I learned to feel things I did not always know how to say. I watch from everywhere I can find: Bollywood, South Indian cinema, Hollywood, French, Italian, Russian, Hong Kong, Chinese, and whatever else finds me. Subtitles never put me off. If the story feels real and the people on screen feel alive, I am in.',
      'It is not just entertainment for me. I love movies because I often see pieces of my own life in them and I catch myself comparing where I am with what is on screen. Some films stay with me long after they end.',
      'If I had to name a favourite director, it would be Quentin Tarantino. His films have a rhythm I keep coming back to and Pulp Fiction is the one I rewatch most. Wong Kar-wai\'s In the Mood for Love sits in a different place for me. It is quieter, slower, and somehow it has stayed with me longer than most films I have ever seen.',
      'The past year and a half has been heavy. I have not watched nearly as many films as I would like not because I stopped loving cinema, but because life asked for attention elsewhere. Once things settle, I am coming back to it. There is still too much I want to see, and too much of myself I find in watching. And one day, I would love to direct a movie of my own.',
    ],
  },
];

const BeyondPage = () => {
  const [unlocked, setUnlocked] = useState(() => canAccessBeyond());
  const [foundCount, setFoundCount] = useState(() => foundBeyondKeyCount());
  const [hasBookmark, setHasBookmark] = useState(() =>
    isEggFound(EASTER_EGGS.bookmark)
  );
  const [hasBike, setHasBike] = useState(() => isEggFound(EASTER_EGGS.bike));

  useEffect(() => {
    const sync = () => {
      setUnlocked(canAccessBeyond());
      setFoundCount(foundBeyondKeyCount());
      setHasBookmark(isEggFound(EASTER_EGGS.bookmark));
      setHasBike(isEggFound(EASTER_EGGS.bike));
    };

    sync();
    window.addEventListener('easter-egg-found', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('easter-egg-found', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <>
      <Seo
        title="Beyond"
        description="A quieter page about who Vatsal Verma is beyond the résumé."
        path="/beyond"
        noindex
      />
      <SectionPage
        eyebrow="Personal"
        title="Beyond"
        subtitle={
          unlocked
            ? 'Who I am beyond the résumé, the person behind the work.'
            : 'Two small keys hidden around the site open this page.'
        }
      >
        <section className="beyond-page">
          <div className="container beyond-page__inner">
            {!unlocked ? (
              <div className="beyond-locked">
                <p className="beyond-locked__label">
                  Locked · {foundCount} of 2 keys
                </p>
                <p className="beyond-locked__message">
                  This page opens once you find both small surprises tucked into
                  the site:
                </p>
                <ol className="beyond-clues">
                  <li className={`beyond-clue${hasBookmark ? ' is-found' : ''}`}>
                    <span className="beyond-clue__status" aria-hidden="true">
                      {hasBookmark ? '✓' : '01'}
                    </span>
                    <span className="beyond-clue__text">
                      Pull down a pinned bookmark ribbon on{' '}
                      <Link to="/blog" className="beyond-page__link">
                        Blog
                      </Link>
                      .
                    </span>
                  </li>
                  <li className={`beyond-clue${hasBike ? ' is-found' : ''}`}>
                    <span className="beyond-clue__status" aria-hidden="true">
                      {hasBike ? '✓' : '02'}
                    </span>
                    <span className="beyond-clue__text">
                      Knock three times on the Royal Enfield Hunter on{' '}
                      <Link to="/about" className="beyond-page__link">
                        About
                      </Link>
                      .
                    </span>
                  </li>
                </ol>
                <Link to="/" className="beyond-page__link beyond-locked__back">
                  ← Back home
                </Link>
              </div>
            ) : (
              <>
                <div className="beyond-identity">
                  <p className="beyond-identity__label">A line I live by</p>
                  <div className="beyond-story">
                    <p className="beyond-story__quote">
                      &ldquo;{QUOTE.text}&rdquo;
                    </p>
                    <p className="beyond-story__cite">{QUOTE.attribution}</p>
                  </div>
                </div>

                <div className="beyond-chapters">
                  {CHAPTERS.map((chapter) => (
                    <article className="beyond-chapter" key={chapter.title}>
                      <span className="beyond-chapter__label">
                        {chapter.label}
                      </span>
                      <h3 className="beyond-chapter__title">{chapter.title}</h3>
                      <div className="beyond-chapter__body">
                        {chapter.body.map((paragraph, index) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>

                <div className="beyond-connect">
                  <div className="beyond-connect__header">
                    <h3 className="beyond-connect__title">
                      Want to know me better?
                    </h3>
                    <p className="beyond-connect__subtitle">
                      If this felt like a real person and not just a portfolio, I
                      would like to hear from you: work, films, the bike, or
                      nothing in particular.
                    </p>
                  </div>
                  <Link to="/contact" className="beyond-connect__cta">
                    Message me
                    <span className="beyond-connect__cta-arrow" aria-hidden>
                      →
                    </span>
                  </Link>
                </div>
              </>
            )}
          </div>
        </section>
      </SectionPage>
    </>
  );
};

export default BeyondPage;
