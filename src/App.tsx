import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LatestPosts } from './components/LatestPosts';
import { Profile } from './components/Profile';
import { SiteLinks } from './components/SiteLinks';

function App() {
  return (
    <div className="page">
      <Header />

      <main className="page__main">
        <div className="shell">
          <div className="home-layout">
            <Profile />
            <SiteLinks />
          </div>

          <LatestPosts />
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
