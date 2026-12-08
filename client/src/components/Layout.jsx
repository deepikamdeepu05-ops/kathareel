import { useEffect, useState } from 'react';
import Navbar from './Navbar';
import { getHealth } from '../services/api';

export default function Layout({ children }) {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    getHealth()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Navbar health={health} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>
      <footer className="border-t border-warm-sand bg-beige/60 py-5 text-center text-xs text-folk-brown/80">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-medium">
            KathaReel — Preserving Kannada &amp; Indian Folk Tales with AI Storytelling
          </p>
          <p>
            Storage:{' '}
            <span className="font-semibold text-deep-purple">
              {health?.storageMode === 'mongodb' ? 'MongoDB' : 'Local Persistent JSON'}
            </span>{' '}
            • AI:{' '}
            <span className="font-semibold text-deep-purple">
              {health?.services?.azureOpenAI === 'configured' ? 'Azure OpenAI' : 'Local Story Engine'}
            </span>
          </p>
        </div>
      </footer>
    </div>
  );
}
