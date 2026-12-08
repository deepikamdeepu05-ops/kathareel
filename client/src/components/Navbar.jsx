import { Link, NavLink } from 'react-router-dom';
import { BookOpen, Film, Home, LayoutDashboard, PlusCircle, Database } from 'lucide-react';

export default function Navbar({ health }) {
  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/create', label: 'Create Reel', icon: PlusCircle },
    { to: '/stories', label: 'My Stories', icon: BookOpen },
  ];

  const storageLabel =
    health?.storageMode === 'mongodb' ? 'MongoDB Connected' : 'Local JSON Mode';

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-warm-sand">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-deep-purple text-marigold flex items-center justify-center shadow-sm group-hover:bg-royal-plum transition-colors">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display text-xl font-bold text-deep-purple tracking-tight">
              Katha<span className="text-saffron">Reel</span>
            </span>
            <p className="text-[11px] text-folk-brown/70 leading-none hidden sm:block">
              ಕನ್ನಡ ಜನಪದ ಕಥೆಗಳು
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-deep-purple text-white shadow-sm'
                    : 'text-folk-brown hover:bg-beige'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span className="hidden md:inline">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
              health?.storageMode === 'mongodb'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-beige text-folk-brown border-warm-sand'
            }`}
            title="Active persistence mode"
          >
            <Database className="w-3.5 h-3.5" />
            {storageLabel}
          </span>
        </div>
      </div>
    </header>
  );
}
