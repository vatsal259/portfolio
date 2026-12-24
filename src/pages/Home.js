import React from 'react';
import Header from '../components/header/Header';
import Footer from '../components/footer/Footer';
import Seo from '../components/seo/Seo';
import { PAGE_SEO, buildHomeJsonLd } from '../seo/siteConfig';
import './Home.css';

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
      </main>

      <Footer compact />
    </div>
  );
};

export default Home;
