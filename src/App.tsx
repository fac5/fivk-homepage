import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LatestPosts } from './components/LatestPosts';
import { Profile } from './components/Profile';
import { SiteLinks } from './components/SiteLinks';

interface AppProps {
  /** 预渲染时的构建年份，用于让服务端与客户端首次渲染保持一致 */
  initialYear?: number;
}

function App({ initialYear }: AppProps = {}) {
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

      <Footer initialYear={initialYear} />
    </div>
  );
}

export default App;
