import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/header/Header';
import Footer from '../components/footer/Footer';
import Seo from '../components/seo/Seo';
import { PAGE_SEO, buildHomeJsonLd } from '../seo/siteConfig';
import { getBlogPostBySlug } from '../seo/blogPosts';
import './Home.css';

const FEATURED_BUILDS = [
  {
    name: 'ArwenForge',
    meta: 'Java 21 · Spring AI · MCP · RBAC',
    description:
      'Profile-based RBAC library for multi-agent Spring AI MCP servers, enforcing least-privilege discovery and fail-closed execution on a shared endpoint.',
    github: 'https://github.com/vatsal259/ArwenForge',
    article: '/blog/introducing-arwenforge',
  },
  {
    name: 'docube-db',
    meta: 'Java · Chunk Trie · Fuzzy Search',
    description:
      'Embedded zero-infra Java library for fuzzy lookup over prefix-heavy invoice, serial, and part codes using trie pruning and Levenshtein ranking.',
    github: 'https://github.com/vatsal259/docube-db',
    demo: 'https://vatsal259.github.io/docube-db/',
    article: '/blog/introducing-docube-db',
  },
];

const FEATURED_GUIDE_SLUGS = [
  'spring-boot-zero-to-architect',
  'java-internals-1000-qa',
  'elasticsearch-complete-course',
  'say-the-shape-first',
];

const FEATURED_GUIDES = FEATURED_GUIDE_SLUGS.map((slug) =>
  getBlogPostBySlug(slug)
).filter(Boolean);

const Home = () => {
  return (
    <div className="page-shell page-shell--home">
      <Seo
        fullTitle={PAGE_SEO.home.fullTitle}
        description={PAGE_SEO.home.description}
        path={PAGE_SEO.home.path}
        jsonLd={buildHomeJsonLd()}
      />
      <main className="page-shell__main" id="main-content">
        <Header />

        <section
          id="home-overview"
          className="home-overview"
          aria-label="Overview of Vatsal Verma's work and writing"
        >
          <div className="container home-overview__container">
            <div className="home-overview__bio">
              <p className="home-overview__eyebrow">Overview</p>
              <p className="home-overview__lead">
                I&apos;m <strong>Vatsal Verma</strong>, a backend and AI software
                engineer at <strong>Amdocs</strong> working with Java, Spring Boot,
                Kafka, Elasticsearch, and distributed systems. Previously an AI/ML
                research intern at <strong>IIT-BHU</strong> and a{' '}
                <strong>VIT Vellore</strong> alum.
              </p>
              <Link to="/about" className="home-overview__more">
                More about me <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="home-overview__block">
              <div className="home-overview__head">
                <h2 className="home-overview__heading">Selected Builds</h2>
                <Link to="/work" className="home-overview__all">
                  All projects <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="home-overview__builds">
                {FEATURED_BUILDS.map((build) => (
                  <article className="home-overview__build" key={build.name}>
                    <p className="home-overview__meta">{build.meta}</p>
                    <h3 className="home-overview__build-title">{build.name}</h3>
                    <p className="home-overview__build-desc">
                      {build.description}
                    </p>
                    <div className="home-overview__links">
                      <a
                        href={build.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="home-overview__link"
                      >
                        GitHub
                      </a>
                      {build.demo && (
                        <a
                          href={build.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="home-overview__link"
                        >
                          Demo
                        </a>
                      )}
                      <Link to={build.article} className="home-overview__link">
                        Writeup
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="home-overview__block">
              <div className="home-overview__head">
                <h2 className="home-overview__heading">Featured Writing</h2>
                <Link to="/blog" className="home-overview__all">
                  All articles <span aria-hidden="true">→</span>
                </Link>
              </div>
              <ol className="home__index">
                {FEATURED_GUIDES.map((post, index) => (
                  <li key={post.slug}>
                    <Link to={`/blog/${post.slug}`} className="home__row">
                      <span className="home__row-index">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="home__row-title">{post.title}</span>
                      <span className="home__row-copy">{post.excerpt}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
