import { Header } from './components/Header';
import { Profile } from './components/Profile';

function App() {
  return (
    <div className="page">
      <Header />

      <main className="page__main">
        <div className="shell">
          <div className="home-layout">
            <Profile />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
