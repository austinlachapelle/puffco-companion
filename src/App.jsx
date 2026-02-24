import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Book, Plus, Star, Flame, Wrench, X, Power, Clock, CheckCircle, Search, BarChart2, Trash2, SortAsc, User, Edit2, ChevronRight } from 'lucide-react';

// --- DATA ---
const INITIAL_STASH = [
  {
    id: 1, brand: '710 Labs', strain: 'Papaya', classification: 'Indica', type: 'Live Rosin',
    rating: 5, vapor: 5, taste: 5, potency: 4, bestTemp: 'Green', finalTempF: 510,
    duration: 45, notes: 'Incredible terpene profile. Perfect on Green for flavor.', date: '2024-10-12'
  },
  {
    id: 2, brand: "Fidel's", strain: 'Hash Hole Blend', classification: 'Hybrid', type: 'Rosin Badder',
    rating: 4, vapor: 4, taste: 4, potency: 5, bestTemp: 'Blue', finalTempF: 490,
    duration: 60, notes: 'Very smooth, but burns a bit fast on higher temps.', date: '2024-10-15'
  }
];

const HEAT_PROFILES = [
  { name: 'Blue',  baseF: 490, baseC: 254, color: 'bg-blue-500',  text: 'text-blue-500',  border: 'border-blue-500',  hex: '#3b82f6' },
  { name: 'Green', baseF: 510, baseC: 265, color: 'bg-green-500', text: 'text-green-500', border: 'border-green-500', hex: '#22c55e' },
  { name: 'Red',   baseF: 530, baseC: 276, color: 'bg-red-500',   text: 'text-red-500',   border: 'border-red-500',   hex: '#ef4444' },
  { name: 'White', baseF: 590, baseC: 310, color: 'bg-white',     text: 'text-black',     border: 'border-white',     hex: '#ffffff' }
];

const TEMP_SUGGESTIONS = {
  'Live Rosin': 'Green', 'Hash Rosin': 'Green', 'Live Hash Rosin': 'Green',
  'Rosin': 'Green', 'Rosin Budder': 'Green', 'Live Rosin Budder': 'Green',
  'Hash Rosin Budder': 'Green', 'Live Hash Rosin Budder': 'Green',
  'Bubble Hash': 'Blue', 'Ice Hash': 'Blue', 'Temple Hash': 'Blue', 'Dry Sift': 'Blue',
  'Live Resin': 'Green', 'Resin': 'Green',
  'BHO': 'Red', 'Shatter': 'Red', 'Diamonds': 'Red', 'Diamonds And Sugar': 'Red', 'Honeycomb': 'Red'
};

function getProfileForTemp(tempF) {
  const sorted = [...HEAT_PROFILES].sort((a, b) => b.baseF - a.baseF);
  for (const profile of sorted) { if (tempF >= profile.baseF) return profile; }
  return HEAT_PROFILES[0];
}

const EXTRACT_TYPES = [
  'Resin','Live Resin','Rosin','Live Rosin','Hash Rosin','Live Hash Rosin',
  'Rosin Budder','Live Rosin Budder','Hash Rosin Budder','Live Hash Rosin Budder',
  'Shatter','BHO','Dry Sift','Ice Hash','Bubble Hash','Temple Hash',
  'Diamonds','Diamonds And Sugar','Honeycomb'
];

// ==========================================
// ROOT APP
// ==========================================
export default function App() {
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap';
    document.head.appendChild(link);
  }, []);

  const [activeTab, setActiveTab] = useState('journal');
  const [stash, setStash] = useState(() => {
    try { const s = localStorage.getItem('puffco-stash'); return s ? JSON.parse(s) : INITIAL_STASH; }
    catch { return INITIAL_STASH; }
  });
  const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [dabsSinceClean, setDabsSinceClean] = useState(() => {
    try { const s = localStorage.getItem('puffco-dabs'); return s ? parseInt(s) : 0; }
    catch { return 0; }
  });
  const [cleanHistory, setCleanHistory] = useState(() => {
    try { const s = localStorage.getItem('puffco-clean-history'); return s ? JSON.parse(s) : []; }
    catch { return []; }
  });
  const [profile, setProfile] = useState(() => {
    try { const s = localStorage.getItem('puffco-profile'); return s ? JSON.parse(s) : { name: '', location: '', device: 'Peak Pro', bio: '', favTemp: 'Green', memberSince: new Date().toISOString().split('T')[0], avatar: '' }; }
    catch { return { name: '', location: '', device: 'Peak Pro', bio: '', favTemp: 'Green', memberSince: new Date().toISOString().split('T')[0], avatar: '' }; }
  });
  const [cleanConfirmOpen, setCleanConfirmOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [repeatItem, setRepeatItem] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try { return !localStorage.getItem('puffco-onboarded'); } catch { return true; }
  });
  const DABS_UNTIL_CLEAN = 30;

  useEffect(() => { localStorage.setItem('puffco-stash', JSON.stringify(stash)); }, [stash]);
  useEffect(() => { localStorage.setItem('puffco-dabs', dabsSinceClean); }, [dabsSinceClean]);
  useEffect(() => { localStorage.setItem('puffco-clean-history', JSON.stringify(cleanHistory)); }, [cleanHistory]);
  useEffect(() => { localStorage.setItem('puffco-profile', JSON.stringify(profile)); }, [profile]);

  const handleCompleteSession = (sessionData, selectedTemp, ratingData) => {
    setDabsSinceClean(prev => prev + 1);
    const newEntry = {
      id: Date.now(),
      brand: sessionData.brand || 'Unspecified', strain: sessionData.strain || 'Quick Session',
      classification: sessionData.classification || 'Hybrid', type: sessionData.type || 'Live Rosin',
      isGlobbing: sessionData.isGlobbing || false,
      brand2: sessionData.brand2 || '', strain2: sessionData.strain2 || '',
      classification2: sessionData.classification2 || '', type2: sessionData.type2 || '',
      finalTempF: sessionData.finalTempF || selectedTemp.baseF,
      duration: sessionData.duration || 0,
      rating: ratingData.rating || 0, vapor: ratingData.vapor || 0,
      taste: ratingData.taste || 0, potency: ratingData.potency || 0,
      bestTemp: selectedTemp.name, notes: ratingData.notes || '',
      date: new Date().toISOString().split('T')[0],
      timeOfDay: new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'
    };
    setStash(prev => [newEntry, ...prev]);
    setIsSessionActive(false);
  };

  const handleDeleteItem = (id) => { setStash(prev => prev.filter(item => item.id !== id)); setSelectedItem(null); };

  const handleClean = () => {
    setCleanHistory(prev => [{ date: new Date().toISOString().split('T')[0], sessions: dabsSinceClean }, ...prev]);
    setDabsSinceClean(0);
    setCleanConfirmOpen(false);
  };

  const streak = (() => {
    if (stash.length === 0) return 0;
    const dates = [...new Set(stash.map(s => s.date))].sort((a, b) => b.localeCompare(a));
    const today = new Date().toISOString().split('T')[0];
    let count = 0;
    for (let i = 0; i < dates.length; i++) {
      const expected = new Date(today);
      expected.setDate(expected.getDate() - i);
      if (dates[i] === expected.toISOString().split('T')[0]) count++;
      else break;
    }
    return count;
  })();

  if (showOnboarding) {
    return <OnboardingScreen onDone={() => { localStorage.setItem('puffco-onboarded', '1'); setShowOnboarding(false); }} />;
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans flex justify-center">
      <div className="w-full max-w-md bg-zinc-950 min-h-screen relative shadow-2xl overflow-hidden flex flex-col">

        <header className="sticky top-0 z-10 bg-black/80 backdrop-blur-md border-b border-zinc-900 px-6 py-4 flex justify-between items-center">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" width="32" height="29" viewBox="0 0 235 215">
              <image xlinkHref="data:image/png;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCADhAOEDASIAAhEBAxEB/8QAHQABAQEBAQEBAQEBAAAAAAAAAAIDCAEHBgUJBP/EAEEQAAECAwQGBAwFAwUBAAAAAAACEgEDBAUGEXIHCBMjdbMJISI2MTIzNDdBQlFSYWJzFEOSsbJjcaEVJCaBosH/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A+IzJm8X4/jE7TMeTFbxeYlwF7TMNpmIcHAXtMwfn/UQ4OAvaZhtMxDg4C9pmG0zEODgL2mYbTMQ4OAvaZhtMxDg4C35/1DaZiHBwFvz/AKhtMxDg4C35/wBQ2mYhwcBe0zDaZiHBwF7TMNpmIcHAXtMwfn/UQ4OAvaZhtMxDg4DV+cGYAiYreLzRDiZit4vMS4DRwcZuDgNHBxm4OA0cHGbg4DRwcZuDgNHBxm4OA0cHGbg4DRwcZuDgNHBxm4OA0Bm4OA0cDNwcBo4OM3BwGjg4zcHAaODjNwcBs4EuAGcxW8XmPHEzPKKzRPALDiABbg4gAWHEAC3BxAAsEAC3BxAAtwcQALcHEAC3AgAW4OIAFuDiABbg4gAW4OIAG4JAGMzyi8xImK3i80SQKcHEuDgKBLg4CgS4OApwJDgKcCXBwFAlwA+uatmjyxNJNoXisa2plRKXJoJc2kqadeEyRMfhjhHsq/tH/B/F0taJb2aOahcy06f8bZClQTJtWmTGMlWPghMh+Wr5R6vhVE+l6hvfi8nDZfNOuK2lp62lmUtVIlz6eamKJkqYmCkrTHwwjCIH+XgOp9M2rKhe3tnRsyVN61rsaavBC/szI+LkV2fqScu2lQ1lmWjUWfadHUUVbTzGTaefLihcuPujCIGQJcHAU4EuAFBxLg4CgS4OAoEuDgNnAzcAImK3i8xOJMxW8XmiHAViMSXHoHuIJcHAViMTw8cBWIxJcHAViMTNSv8AHrj6j7FoY0B3ov5CValpwm2Dd5UcU1M2X/uKhP8ARlx9mPxq7PrTBYHzS69hW5ee2pVi3fsuotKvneLJkpxbD1qXHxUp+ceyfQtMOiCfoyuPYdqWtaCau2bSq1Sp8mnhuJCYS4qbCMYOUrH2uzlO0tHtxrsXEsX/AEq7Nly6SUrBU2bHtTp6vimTI9pSv7+A+I6/fdO6vE5nJiB+U1Cu/F5eGS+adhHHeoT34vJwyXzTsQAfg9K2iu6mkeztnbdFCVXykxhTWhT4JqJPyd7Sfpj1H7wAf54aYtEt6NGVYiZakJdZZE+dsqS0ZPUmZHCMYJWj8uY2EertQ6uyqJ8+xO2NeT0N0vGqf+E04lcBWIxJcHAViMSXHoHuIxPAB7iMTw8cBq4EADOYreLzRJceTFbxeaJLgLcHEODgLcHEODgLcHEODgLcf17oXZt+9tvSrFu5Zc+0q2d7EtOCZafWuYuPZSmHvj/KJ/FcdW9H6iXs76TmJe6hS5vXhv8AqA/XaFNXC710vw9s3u2Fv24nBcuVFONHSqh14oTHyivrX7uylJ9+AAHM2v73TunxObyYnTJzJr/907p8Tm8mIH5TUH783n4bK5h2Mcb6gvfm8/DJXMOyAAAA+C68/obpONU/8JpxG47a16fQ3S8akcuacROAtwcQ4OAtwcQ4OAtwcQ4OAtwcQ4OA3cDMARMVvF5okuJmK3i80TwC3BxAAtwcQMQLcHEDEC3HWHR9ebX0+5RftOOTMTrPo+PNb6fcov2nAdVgAAcx9IF3UulxSZyYnThzB0gvdO6fFZvIiB+V1A+/t5+GSubE7JOM9QDv5efhkrmxOzAAAA+A69nobouOSOVOOInHbevh6GKLjkjlTjiHEC3BxAxAtwcQALcHEAC3AgYgauBLgBlMVvF5okuEzyq80SALcHEHrgKcHEuPALcHEAC3HWvR6+ZXz+5RftOOSHHW/R6eY31+7RftOA6tAAA5f6QeP/FLocVm8hR1Acu9IV3UuhxSbyFAflOj+7+Xn4XJ5sTs04w6Pzv5enhcnmxOzwAAA5/18vQxRccp+VOOHXHcGvn6FqDjkjlTjhwC3BxAAtwcS48AtwcQeuApwcQeuA2xBAAymeUVmiS48mK3is0SXAW4OIcHAW4OIcHAW4EODgLOuejy8yvt96i/acchuOu+jv8AMr7/AHqL+M4DrAAADl3pC+6F0eKzeQo6iOW+kN7n3R4rN5CgPyXR89/b08Llc6J2icWdHtHHSBerhUnmxO0wAB880v6W7o6MrP2luVsZ9ozIRVTWZTRgqonfNvsp+pXV/wBgfgNfX0L0XHKflTjhk/f6aNL97NKddJja2yo7LpZkV0VmU/XLlKwjB61R7UyZhGMMY+/spTirH564CwQ4OAsOIcHAW4OIcHAWCHBwGrgS4AZTPKrzRPCJit4vNE8cBoeOIcHAaHjiHBwGgM3BwGh170d3mV9vvUX8Zxx84+k6BNL9r6Jbfqqmjo5No2VaOzTX0cxTFKY5qpavZVByvD2Vf+kh/pSD8Pos0m3S0lWNCvuxaiZs6WmH4minYIqaaMfVMl//AGGKY+qJ+4AHLfSH9z7o8Vm8hR1Ics9Ij3OuhxWbyIgfkOj09IF6uFSebE7Mr6umoaKbW1tRKpqeUiK5s6auCEITDwxjGPgP8+tVnSbd/Rfal5rct38RPXUWfKkUdNToxmVEyC4xwx8VKfnH/J/C0zaZb4aUKxcu1qj8BYqVOkWRSzI7BOHgjMj+ar5x6vhTAD7rpy1q0S41Fh6L1Imq65cy250vGWmP9BEfGzr6vhSrxjk+0q6stO0ai07TrKitramY+fU1EyMybNV74qif8bg4DQGbg4DQGbg4C3BxDg4DQ8cQ4OAtx6ZuDgNwZuAGUxW8XmiS4TFbxeaJLgKcHEuDgKcHEuDgKcHEuDgKcHEuDgP6Ng2zal3rZkWtYVoVVm19PHGVUUy4oUn5fUn5R6lHYOgjWqsu1oU9haTI09lV8ezLtdEGUs6Pq2sPylfPxMninFrg4D/XKTNlT5SJ0mYmZKWmCkqTHGCoR8EYROX+kT7l3R4rM5Kj4JoR073w0YTZNFKmKte7z95ZlTMjhLh75K/y1fLxPp9o+h63GlC6GkzRldS0Ls2i+fKtJcaqgn4IqaWMZEfHT8P1wcmPxAczuDiXBwFOKcZuDgKcHEuDgKcHEuDgKcHEuDgKcHEuDgKcHEuDgN3AhwAxmK3i80TzEmZ5VeaJ4BeIxIAF4jEgAXiMSABeIxIAF4jEgAXiCABeIxIAF4jEgAXiMSABeIxIAF4jEgAXiMSABeIxIAGwIAGMxW8XmiS48mK3i80SXAWCHBwFghwcBbgQ4OAtwIcHAWHEODgLBDg4Cw4hwcBYIcHAWCHBwFghwcBbg4hwcBbg4hwcBYcQ4OA/6AZACJit4rNEzxExW8XmiS4DRwcZuDgKxGJLg4DRwcZuDgNHBxm4OArEYkuDgKxKcZuDgNHE4kuDgKxKcZuDgNHBxm4OA0cHGbg4CsSnGbg4CsSnGbg4CsRiS4OA3cCHAAryizwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJAAH/2Q==" x="0" y="0" width="235" height="215"/>
            </svg>
            <span style={{
              fontFamily: "'Bebas Neue', 'Arial Black', Impact, sans-serif",
              fontSize: '30px',
              fontWeight: '900',
              letterSpacing: '0.15em',
              color: 'white',
              lineHeight: 1
            }}>PUFFCO</span>
          </div>
          <div className="flex items-center gap-3">
            {streak > 1 && (
              <div className="flex items-center gap-1 bg-orange-500/10 border border-orange-500/30 px-2 py-1 rounded-full">
                <span className="text-orange-400 text-[10px] font-bold">🔥 {streak}d</span>
              </div>
            )}
            <div className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Companion</div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-24">
          {activeTab === 'journal' && <JournalTab stash={stash} onOpenModal={() => setIsAddingModalOpen(true)} onSelectItem={setSelectedItem} />}
          {activeTab === 'stats' && <StatsTab stash={stash} streak={streak} />}
          {activeTab === 'maintenance' && <MaintenanceTab dabsSinceClean={dabsSinceClean} limit={DABS_UNTIL_CLEAN} onCleanRequest={() => setCleanConfirmOpen(true)} cleanHistory={cleanHistory} />}
          {activeTab === 'profile' && <ProfileTab profile={profile} onSave={setProfile} stash={stash} streak={streak} dabsSinceClean={dabsSinceClean} />}
        </main>

        <nav className="absolute bottom-0 w-full bg-zinc-950 border-t border-zinc-900 pt-2 pb-4 px-2 flex justify-around items-center z-20">
          <button onClick={() => setActiveTab('journal')} className={`flex flex-col items-center gap-1 p-2 transition-colors ${activeTab === 'journal' ? 'text-white' : 'text-zinc-600'}`}>
            <Book size={20} /><span className="text-[10px] uppercase tracking-wider font-medium">Stash</span>
          </button>
          <button onClick={() => setActiveTab('stats')} className={`flex flex-col items-center gap-1 p-2 transition-colors ${activeTab === 'stats' ? 'text-white' : 'text-zinc-600'}`}>
            <BarChart2 size={20} /><span className="text-[10px] uppercase tracking-wider font-medium">Stats</span>
          </button>
          <div className="relative -top-6">
            <button onClick={() => setIsSessionActive(true)} className="bg-white text-black p-4 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.2)] active:scale-95 transition-transform">
              <Flame size={24} className="fill-black" />
            </button>
          </div>
          <button onClick={() => setActiveTab('maintenance')} className={`flex flex-col items-center gap-1 p-2 transition-colors ${activeTab === 'maintenance' ? 'text-white' : 'text-zinc-600'}`}>
            <Wrench size={20} /><span className="text-[10px] uppercase tracking-wider font-medium">Care</span>
          </button>
          <button onClick={() => setActiveTab('profile')} className={`flex flex-col items-center gap-1 p-2 transition-colors ${activeTab === 'profile' ? 'text-white' : 'text-zinc-600'}`}>
            {profile.avatar ? (
              <div className={`w-6 h-6 rounded-full overflow-hidden border-2 transition-colors ${activeTab === 'profile' ? 'border-white' : 'border-zinc-600'}`}>
                <img src={profile.avatar} alt="Profile" className="w-full h-full object-cover" />
              </div>
            ) : (
              <User size={20} />
            )}
            <span className="text-[10px] uppercase tracking-wider font-medium">Profile</span>
          </button>
        </nav>

        {isAddingModalOpen && (
          <AddStashModal onClose={() => setIsAddingModalOpen(false)}
            onSave={(entry) => { setStash(p => [{ id: Date.now(), ...entry }, ...p]); setIsAddingModalOpen(false); }} />
        )}
        {isSessionActive && <SessionOverlay stash={stash} onClose={() => setIsSessionActive(false)} onComplete={handleCompleteSession} />}
        {cleanConfirmOpen && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center p-6">
            <div className="w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle size={20} className="text-green-400" />
                <h3 className="text-base font-semibold tracking-wide">Log ISO Soak?</h3>
              </div>
              <p className="text-sm text-zinc-400 mb-6 leading-relaxed">This will reset your session counter and log today's clean date.</p>
              <div className="flex gap-3">
                <button onClick={() => setCleanConfirmOpen(false)} className="flex-1 py-3 rounded-xl border border-zinc-700 text-zinc-400 text-xs uppercase tracking-widest font-bold hover:text-white transition-colors">Cancel</button>
                <button onClick={handleClean} className="flex-1 py-3 rounded-xl bg-white text-black text-xs uppercase tracking-widest font-bold hover:bg-zinc-200 transition-colors">Confirm Clean</button>
              </div>
            </div>
          </div>
        )}
        {selectedItem && (
          <StashDetailModal item={selectedItem} onClose={() => setSelectedItem(null)}
            onRepeat={(item) => { setSelectedItem(null); setRepeatItem(item); }}
            onDelete={handleDeleteItem} />
        )}
        {repeatItem && (
          <RepeatSessionOverlay item={repeatItem} onClose={() => setRepeatItem(null)}
            onComplete={(sessionData, selectedTemp, ratingData) => { handleCompleteSession(sessionData, selectedTemp, ratingData); setRepeatItem(null); }} />
        )}
      </div>
    </div>
  );
}

// ==========================================
// ONBOARDING
// ==========================================
function OnboardingScreen({ onDone }) {
  const [step, setStep] = useState(0);
  const steps = [
    { icon: '🔥', title: 'Welcome to Puffco Companion', body: 'Track every dab. Rate your concentrates. Keep your Peak in perfect shape.' },
    { icon: '📓', title: 'Hash Stash', body: 'Log your sessions with strain, temp, ratings and notes. Build your personal concentrate library.' },
    { icon: '📊', title: 'Stats & Insights', body: 'See your average ratings, favorite temps, most-used strains and session streaks.' },
    { icon: '🔧', title: 'Peak Care', body: 'Track sessions since your last clean. Get reminded when it\'s time for an ISO soak.' },
  ];
  const current = steps[step];
  return (
    <div className="min-h-screen bg-black text-white flex justify-center">
      <div className="w-full max-w-md flex flex-col items-center justify-center px-8 py-16">
        <div className="text-7xl mb-8">{current.icon}</div>
        <h1 className="text-2xl font-light tracking-widest uppercase text-center mb-4">{current.title}</h1>
        <p className="text-zinc-400 text-center leading-relaxed mb-12">{current.body}</p>
        <div className="flex gap-2 mb-10">
          {steps.map((_, i) => <div key={i} className={`h-1 rounded-full transition-all ${i === step ? 'w-8 bg-white' : 'w-2 bg-zinc-700'}`} />)}
        </div>
        {step < steps.length - 1
          ? <button onClick={() => setStep(s => s + 1)} className="w-full py-5 rounded-2xl bg-white text-black font-bold tracking-widest uppercase hover:bg-zinc-200 transition-colors">Next</button>
          : <button onClick={onDone} className="w-full py-5 rounded-2xl bg-white text-black font-bold tracking-widest uppercase hover:bg-zinc-200 transition-colors">Get Started</button>}
        {step < steps.length - 1 && <button onClick={onDone} className="mt-4 text-xs text-zinc-600 uppercase tracking-widest font-bold hover:text-white transition-colors">Skip</button>}
      </div>
    </div>
  );
}

// ==========================================
// SESSION OVERLAY
// ==========================================
function SessionOverlay({ onClose, onComplete, stash }) {
  const [phase, setPhase] = useState('details');
  const [selectedTemp, setSelectedTemp] = useState(HEAT_PROFILES[1]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [isGlobbing, setIsGlobbing] = useState(false);
  const [boosts, setBoosts] = useState(0);
  const finalSessionRef = useRef(null);
  const scrollRef = useRef(null);
  const [sessionData, setSessionData] = useState({ brand: '', strain: '', classification: 'Hybrid', type: 'Live Rosin', brand2: '', strain2: '', classification2: 'Hybrid', type2: 'Live Rosin' });
  const [ratingData, setRatingData] = useState({ vapor: 0, taste: 0, potency: 0, rating: 0, notes: '' });

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; }, [phase]);
  useEffect(() => {
    const suggestion = TEMP_SUGGESTIONS[sessionData.type];
    if (suggestion) { const p = HEAT_PROFILES.find(p => p.name === suggestion); if (p) setSelectedTemp(p); }
  }, [sessionData.type]);

  const triggerHaptic = (pattern) => { if (navigator.vibrate) navigator.vibrate(pattern); };
  const detailsValid = sessionData.brand.trim() && sessionData.strain.trim() && (!isGlobbing || (sessionData.brand2.trim() && sessionData.strain2.trim()));
  const handleNextToSelect = () => { if (detailsValid) setPhase('select'); };
  const startHeating = () => { triggerHaptic([50]); setPhase('heating'); };
  const startInhale = () => { triggerHaptic([200, 100, 200]); setPhase('active'); setTimeLeft(30); setTotalDuration(0); setBoosts(0); };
  const extendTime = () => { triggerHaptic([30]); setTimeLeft(prev => prev + 30); };
  const boostTemp = () => { triggerHaptic([40, 40]); setBoosts(prev => prev + 1); };

  const handleEndSession = useCallback(() => {
    triggerHaptic([500]);
    const finalTempF = selectedTemp.baseF + (boosts * 18);
    const finalProfile = getProfileForTemp(finalTempF);
    finalSessionRef.current = { ...sessionData, isGlobbing, finalTempF, duration: totalDuration, selectedTemp: finalProfile };
    setPhase('rating');
  }, [boosts, selectedTemp, sessionData, isGlobbing, totalDuration]);

  useEffect(() => {
    if (phase !== 'active') return;
    if (timeLeft <= 0) { handleEndSession(); return; }
    const timer = setTimeout(() => { setTimeLeft(prev => prev - 1); setTotalDuration(prev => prev + 1); }, 1000);
    return () => clearTimeout(timer);
  }, [phase, timeLeft, handleEndSession]);

  const finalizeSession = () => { const fs = finalSessionRef.current; if (!fs) return; onComplete(fs, fs.selectedTemp, ratingData); };

  const uniqueStash = stash.filter((v, i, a) => v.strain !== 'Quick Session' && v.brand !== 'Unspecified' && a.findIndex(t => t.strain === v.strain && t.brand === v.brand) === i);
  const handleQuickLoad = (e) => {
    const val = e.target.value; if (!val) return;
    const sel = uniqueStash.find(s => s.id.toString() === val);
    if (sel) setSessionData(prev => ({ ...prev, brand: sel.brand, strain: sel.strain, classification: sel.classification, type: sel.type }));
    e.target.value = '';
  };
  const handleRemoveGlob = () => { setIsGlobbing(false); setSessionData(prev => ({ ...prev, brand2: '', strain2: '', classification2: 'Hybrid', type2: 'Live Rosin' })); };

  const effectiveTempF = selectedTemp.baseF + (boosts * 18);
  const activeProfile = getProfileForTemp(effectiveTempF);

  return (
    <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center animate-in fade-in duration-300">
      <div ref={scrollRef} className="relative z-10 w-full px-8 flex flex-col h-full max-h-screen pt-20 pb-10 overflow-y-auto">

        {phase === 'details' && (
          <div className="w-full flex flex-col flex-1 animate-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-light tracking-widest mb-2 uppercase text-center">Load Chamber</h2>
            <p className="text-zinc-500 text-sm mb-8 text-center">Log what you're dabbing.</p>
            <div className="space-y-6 flex-1">
              {uniqueStash.length > 0 && (
                <div className="bg-zinc-900/40 p-4 rounded-2xl border border-zinc-800/50">
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-3 flex items-center gap-2"><Book size={12} /> Load from Stash</label>
                  <select onChange={handleQuickLoad} defaultValue="" className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:border-white focus:outline-none transition-colors appearance-none">
                    <option value="" disabled>Select a previously logged dab...</option>
                    {uniqueStash.map(item => <option key={item.id} value={item.id}>{item.brand} — {item.strain}</option>)}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Brand *</label>
                  <input type="text" placeholder="e.g. 710 Labs" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors" value={sessionData.brand} onChange={e => setSessionData(p => ({ ...p, brand: e.target.value }))} /></div>
                <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Strain *</label>
                  <input type="text" placeholder="e.g. Papaya" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors" value={sessionData.strain} onChange={e => setSessionData(p => ({ ...p, strain: e.target.value }))} /></div>
              </div>
              <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Classification</label>
                <div className="grid grid-cols-3 gap-2">{['Indica', 'Hybrid', 'Sativa'].map(cls => (<button key={cls} onClick={() => setSessionData(p => ({ ...p, classification: cls }))} className={`py-3 rounded-xl text-xs font-semibold tracking-wider uppercase transition-colors border ${sessionData.classification === cls ? 'bg-white text-black border-white' : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-zinc-600'}`}>{cls}</button>))}</div>
              </div>
              <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Extract Type</label>
                <select className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors appearance-none" value={sessionData.type} onChange={e => setSessionData(p => ({ ...p, type: e.target.value }))}>
                  {EXTRACT_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
                {TEMP_SUGGESTIONS[sessionData.type] && (
                  <p className="text-[10px] text-zinc-500 mt-2 flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full inline-block ${HEAT_PROFILES.find(p => p.name === TEMP_SUGGESTIONS[sessionData.type])?.color}`} /> Suggested: {TEMP_SUGGESTIONS[sessionData.type]} for {sessionData.type}
                  </p>
                )}
              </div>
              {!isGlobbing ? (
                <button onClick={() => setIsGlobbing(true)} className="w-full py-4 rounded-xl border border-dashed border-zinc-700 text-zinc-400 text-xs font-bold tracking-widest uppercase hover:text-white hover:border-zinc-500 transition-colors">+ Glob It (Mix Concentrates)</button>
              ) : (
                <div className="border-t border-zinc-800 pt-6 animate-in fade-in duration-300">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-[10px] uppercase tracking-widest font-bold text-purple-400">Secondary Concentrate</h3>
                    <button onClick={handleRemoveGlob} className="text-[10px] text-zinc-500 uppercase font-bold hover:text-red-400 transition-colors">Remove</button>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Brand 2 *</label><input type="text" placeholder="e.g. Frosty" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors" value={sessionData.brand2} onChange={e => setSessionData(p => ({ ...p, brand2: e.target.value }))} /></div>
                    <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Strain 2 *</label><input type="text" placeholder="e.g. Wedding Cake" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors" value={sessionData.strain2} onChange={e => setSessionData(p => ({ ...p, strain2: e.target.value }))} /></div>
                  </div>
                  <div className="mb-4"><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Classification 2</label>
                    <div className="grid grid-cols-3 gap-2">{['Indica', 'Hybrid', 'Sativa'].map(cls => (<button key={'g-' + cls} onClick={() => setSessionData(p => ({ ...p, classification2: cls }))} className={`py-3 rounded-xl text-xs font-semibold tracking-wider uppercase transition-colors border ${sessionData.classification2 === cls ? 'bg-white text-black border-white' : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-zinc-600'}`}>{cls}</button>))}</div>
                  </div>
                  <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Extract Type 2</label>
                    <select className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors appearance-none" value={sessionData.type2} onChange={e => setSessionData(p => ({ ...p, type2: e.target.value }))}>
                      {EXTRACT_TYPES.map(type => <option key={'g-' + type} value={type}>{type}</option>)}
                    </select>
                  </div>
                </div>
              )}
            </div>
            <button onClick={handleNextToSelect} className={`w-full py-5 rounded-2xl font-bold tracking-widest uppercase mt-8 transition-colors ${detailsValid ? 'bg-white text-black hover:bg-zinc-200' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'}`}>Next Step</button>
            <button onClick={() => { finalSessionRef.current = { brand:'', strain:'', classification:'Hybrid', type:'Live Rosin', isGlobbing:false, brand2:'', strain2:'', classification2:'', type2:'', finalTempF: selectedTemp.baseF, duration:0, selectedTemp }; setPhase('select'); }} className="w-full py-4 text-xs text-zinc-500 uppercase tracking-widest font-bold mt-2 hover:text-white transition-colors">Skip Logging</button>
          </div>
        )}

        {phase === 'select' && (
          <div className="w-full flex flex-col justify-center flex-1 animate-in slide-in-from-right duration-500">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-light tracking-widest mb-2 uppercase">Select Heat</h2>
              <p className="text-zinc-500 text-sm">Match your Peak's current setting.</p>
            </div>
            <div className="grid grid-cols-2 gap-4 w-full mb-12">
              {HEAT_PROFILES.map(profile => (
                <button key={profile.name} onClick={() => setSelectedTemp(profile)} className={`py-5 rounded-2xl border transition-all flex flex-col items-center gap-2 ${selectedTemp.name === profile.name ? 'border-white bg-zinc-900 scale-105 shadow-lg' : 'border-zinc-800 bg-black text-zinc-600 hover:border-zinc-600'}`}>
                  <div className={`w-4 h-4 rounded-full ${profile.color}`} />
                  <span className="text-xs uppercase tracking-widest font-bold">{profile.name}</span>
                  <span className="text-[10px] font-semibold opacity-70 tracking-widest">{profile.baseF}°F</span>
                  {TEMP_SUGGESTIONS[sessionData.type] === profile.name && <span className="text-[9px] text-zinc-400 uppercase tracking-widest">Suggested</span>}
                </button>
              ))}
            </div>
            <button onClick={startHeating} className={`w-full py-5 rounded-2xl font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${selectedTemp.color} ${selectedTemp.name === 'White' ? 'text-black' : 'text-white'}`}>
              <Power size={20} /> Begin Session
            </button>
          </div>
        )}

        {(phase === 'heating' || phase === 'active') && (
          <div className="flex flex-col items-center justify-center w-full flex-1 animate-in zoom-in-95 duration-500">
            <div className={`absolute inset-0 opacity-20 transition-colors duration-700 pointer-events-none animate-pulse ${activeProfile.color}`} />
            <div className="relative w-64 h-64 flex items-center justify-center mb-8">
              <div className={`absolute inset-0 rounded-full border-4 ${activeProfile.border} opacity-50 transition-colors duration-700 ${phase === 'heating' ? 'animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]' : 'animate-[ping_4s_cubic-bezier(0,0,0.2,1)_infinite]'}`} />
              <div className={`w-48 h-48 rounded-full flex flex-col items-center justify-center bg-zinc-950 border-2 ${activeProfile.border} ${activeProfile.text} transition-colors duration-700`} style={{ boxShadow: `0 0 60px ${activeProfile.hex}60` }}>
                <span className={`text-6xl font-light tracking-tighter text-white transition-colors duration-700`} style={{ filter: `drop-shadow(0 0 12px ${activeProfile.hex})` }}>
                  {phase === 'heating' ? <Flame size={56} className="animate-pulse" /> : timeLeft}
                </span>
                <span className="text-xs text-zinc-400 uppercase tracking-widest mt-2">{phase === 'heating' ? 'Heating...' : `${activeProfile.name} • ${effectiveTempF}°F`}</span>
              </div>
            </div>
            <div className="h-8 flex items-center justify-center mb-4">
              {activeProfile.name !== selectedTemp.name && phase === 'active' ? (
                <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border ${activeProfile.border} bg-zinc-950 animate-in fade-in duration-500`}>
                  <div className={`w-2 h-2 rounded-full ${activeProfile.color}`} />
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${activeProfile.text}`}>Boosted to {activeProfile.name}</span>
                </div>
              ) : (
                <p className="text-zinc-400 text-sm animate-pulse">{phase === 'heating' ? 'Wait for the double buzz...' : 'Enjoy your session.'}</p>
              )}
            </div>
            {phase === 'heating' ? (
              <div className="flex flex-col w-full gap-3 px-4">
                <button onClick={startInhale} className="w-full py-4 rounded-2xl bg-white text-black text-xs uppercase tracking-widest font-bold hover:bg-zinc-200 transition-colors">Start Inhale Timer</button>
                <button onClick={onClose} className="w-full py-3 rounded-full border border-zinc-700 text-zinc-400 text-xs uppercase tracking-widest hover:bg-zinc-900 hover:text-white transition-colors">Cancel Heat-up</button>
              </div>
            ) : (
              <div className="flex w-full gap-2 px-4">
                <button onClick={extendTime} className="flex-1 py-4 rounded-2xl border border-zinc-700 bg-zinc-900 text-white text-[10px] uppercase tracking-widest font-bold flex flex-col items-center justify-center gap-1 hover:bg-zinc-800 transition-colors"><Clock size={16} /> +30s</button>
                <button onClick={boostTemp} className="flex-1 py-4 rounded-2xl border border-zinc-700 bg-zinc-900 text-white text-[10px] uppercase tracking-widest font-bold flex flex-col items-center justify-center gap-1 hover:bg-zinc-800 transition-colors"><Flame size={16} className={activeProfile.text} /> +18°F</button>
                <button onClick={handleEndSession} className="flex-1 py-4 rounded-2xl bg-white text-black text-[10px] uppercase tracking-widest font-bold flex flex-col items-center justify-center gap-1 hover:bg-zinc-200 transition-colors"><Power size={16} /> End</button>
              </div>
            )}
          </div>
        )}

        {phase === 'rating' && (
          <div className="w-full flex flex-col flex-1 animate-in slide-in-from-right duration-500">
            <h2 className="text-2xl font-light tracking-widest mb-2 uppercase text-center">Sesh Rating</h2>
            <p className="text-zinc-500 text-sm mb-6 text-center">How was that dab?</p>
            {finalSessionRef.current?.strain && (
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl px-4 py-3 mb-6 flex items-center justify-between">
                <div><p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">{finalSessionRef.current.brand}</p><p className="text-sm font-medium text-white">{finalSessionRef.current.strain}</p></div>
                <div className="flex items-center gap-2"><div className={`w-2.5 h-2.5 rounded-full ${finalSessionRef.current.selectedTemp?.color}`} /><span className="text-xs text-zinc-400 font-bold">{finalSessionRef.current.finalTempF}°F</span></div>
              </div>
            )}
            <div className="space-y-5 flex-1 overflow-y-auto pb-4">
              {[{ key: 'vapor', label: 'Vapor Quality' }, { key: 'taste', label: 'Taste / Terps' }, { key: 'potency', label: 'Potency' }, { key: 'rating', label: 'Overall Rating' }].map(metric => (
                <div key={metric.key}><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">{metric.label}</label>
                  <div className="flex gap-2">{[1,2,3,4,5].map(star => (<button key={star} onClick={() => setRatingData(p => ({ ...p, [metric.key]: star }))} className="p-1 active:scale-90 transition-transform"><Star size={26} className={star <= ratingData[metric.key] ? 'fill-white text-white' : 'text-zinc-700'} /></button>))}</div>
                </div>
              ))}
              <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Notes</label>
                <textarea rows={3} placeholder="Flavor profile, effects, notes..." className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white resize-none focus:border-white focus:outline-none transition-colors" value={ratingData.notes} onChange={e => setRatingData(p => ({ ...p, notes: e.target.value }))} />
              </div>
            </div>
            <button onClick={finalizeSession} className="w-full py-5 rounded-2xl bg-white text-black font-bold tracking-widest uppercase mt-4 hover:bg-zinc-200 transition-colors">Save Session</button>
            <button onClick={finalizeSession} className="w-full py-4 text-xs text-zinc-500 uppercase tracking-widest font-bold mt-2 hover:text-white transition-colors">Skip Rating</button>
          </div>
        )}
      </div>
      {(phase === 'details' || phase === 'select') && (
        <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-zinc-900 rounded-full text-zinc-400 hover:text-white transition-colors z-20"><X size={20} /></button>
      )}
    </div>
  );
}

// ==========================================
// JOURNAL TAB
// ==========================================
function JournalTab({ stash, onOpenModal, onSelectItem }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [showSort, setShowSort] = useState(false);

  const FILTER_CATEGORIES = {
    'All': [],
    'Rosin': ['Rosin','Live Rosin','Hash Rosin','Live Hash Rosin','Rosin Budder','Live Rosin Budder','Hash Rosin Budder','Live Hash Rosin Budder'],
    'Hash':  ['Bubble Hash','Ice Hash','BHO','Hash Rosin','Dry Sift','Temple Hash','Live Hash Rosin'],
    'Resin': ['Resin','Live Resin','Diamonds','Diamonds And Sugar','Honeycomb','Shatter']
  };

  const filtered = stash
    .filter(item => activeFilter === 'All' || FILTER_CATEGORIES[activeFilter]?.includes(item.type))
    .filter(item => !searchQuery || item.strain.toLowerCase().includes(searchQuery.toLowerCase()) || item.brand.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'strain') return a.strain.localeCompare(b.strain);
      if (sortBy === 'temp') return (a.finalTempF || 0) - (b.finalTempF || 0);
      return b.date.localeCompare(a.date);
    });

  return (
    <div className="p-6 space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <div><h1 className="text-2xl font-light tracking-wide">Hash Stash</h1><p className="text-zinc-500 text-sm mt-1">{stash.length} session{stash.length !== 1 ? 's' : ''} logged</p></div>
        <div className="flex gap-2">
          <div className="relative">
            <button onClick={() => setShowSort(s => !s)} className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 p-2 rounded-full border border-zinc-800 transition-colors"><SortAsc size={16} /></button>
            {showSort && (
              <div className="absolute right-0 top-10 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden z-30 w-40 shadow-xl">
                {[{ key: 'date', label: 'Newest First' }, { key: 'rating', label: 'Highest Rated' }, { key: 'strain', label: 'Strain A–Z' }, { key: 'temp', label: 'Temp Low–High' }].map(opt => (
                  <button key={opt.key} onClick={() => { setSortBy(opt.key); setShowSort(false); }} className={`w-full text-left px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${sortBy === opt.key ? 'text-white bg-zinc-800' : 'text-zinc-500 hover:text-white hover:bg-zinc-800'}`}>{opt.label}</button>
                ))}
              </div>
            )}
          </div>
          <button onClick={onOpenModal} className="bg-zinc-900 hover:bg-zinc-800 text-white p-2 rounded-full border border-zinc-800 transition-colors"><Plus size={20} /></button>
        </div>
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input type="text" placeholder="Search strain or brand..." className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"><X size={14} /></button>}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-6 px-6" style={{ scrollbarWidth: 'none' }}>
        {Object.keys(FILTER_CATEGORIES).map(filter => (
          <button key={filter} onClick={() => setActiveFilter(filter)} className={`px-4 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all border ${activeFilter === filter ? 'bg-white text-black border-white' : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-zinc-300'}`}>{filter}</button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-16 flex flex-col items-center gap-4">
            <div className="text-5xl opacity-30">🌿</div>
            <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold">{searchQuery ? `No results for "${searchQuery}"` : `No ${activeFilter} logs yet.`}</p>
          </div>
        ) : filtered.map(item => <StashCard key={item.id} item={item} onSelect={() => onSelectItem(item)} />)}
      </div>
    </div>
  );
}

function StashCard({ item, onSelect }) {
  const tempProfile = HEAT_PROFILES.find(p => p.name === item.bestTemp);
  return (
    <div onClick={onSelect} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-600 transition-all cursor-pointer active:scale-[0.99]">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1 min-w-0 pr-3">
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mb-1 truncate">{item.brand}</p>
          <h3 className="text-lg font-medium leading-tight">{item.strain}</h3>
          <div className="flex gap-2 mt-1"><span className="text-xs text-zinc-500">{item.classification}</span><span className="text-xs text-zinc-600">•</span><span className="text-xs text-zinc-500">{item.type}</span></div>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          {tempProfile && (
            <div className="flex items-center gap-1.5 bg-black px-3 py-1.5 rounded-full border border-zinc-800">
              <div className={`w-2 h-2 rounded-full ${tempProfile.color}`} />
              <span className="text-[10px] font-bold uppercase tracking-widest">{tempProfile.name}</span>
              {item.finalTempF && <span className="text-[9px] text-zinc-500 font-bold ml-1">({item.finalTempF}°F)</span>}
            </div>
          )}
          {item.duration > 0 && (
            <div className="flex items-center gap-1.5 bg-zinc-950/50 px-2 py-1 rounded-full border border-zinc-800/50">
              <Clock size={10} className="text-zinc-500" />
              <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">{Math.floor(item.duration / 60) > 0 ? `${Math.floor(item.duration / 60)}m ` : ''}{item.duration % 60}s</span>
            </div>
          )}
        </div>
      </div>
      {item.isGlobbing && item.strain2 && (
        <div className="mb-4 bg-zinc-950/50 p-3 rounded-xl border border-purple-900/40">
          <p className="text-[10px] text-purple-400 uppercase tracking-widest font-bold mb-1">Mixed With</p>
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">{item.brand2}</p>
          <h4 className="text-sm font-medium mt-0.5">{item.strain2}</h4>
        </div>
      )}
      {item.notes ? <p className="text-sm text-zinc-400 leading-relaxed mb-4 italic">"{item.notes}"</p> : null}
      <div className="flex items-center justify-between border-t border-zinc-800 pt-4 mt-2">
        <div className="flex gap-1">{[...Array(5)].map((_, i) => <Star key={i} size={14} className={i < item.rating ? 'fill-white text-white' : 'text-zinc-700'} />)}</div>
        <div className="flex items-center gap-2">
          {item.timeOfDay && <span className="text-[9px] text-zinc-700 uppercase tracking-widest font-bold">{item.timeOfDay}</span>}
          <span className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold">{item.date}</span>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// STATS TAB
// ==========================================
function StatsTab({ stash, streak }) {
  if (stash.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center justify-center h-64 gap-4">
        <div className="text-5xl opacity-30">📊</div>
        <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold text-center">No sessions yet.<br />Start a sesh to see your stats.</p>
      </div>
    );
  }

  const avg = (key) => { const vals = stash.filter(s => s[key] > 0).map(s => s[key]); return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '—'; };
  const totalTime = stash.reduce((a, b) => a + (b.duration || 0), 0);
  const tempCounts = stash.reduce((acc, s) => { acc[s.bestTemp] = (acc[s.bestTemp] || 0) + 1; return acc; }, {});
  const favTemp = Object.entries(tempCounts).sort((a, b) => b[1] - a[1])[0];
  const strainCounts = stash.reduce((acc, s) => { const k = `${s.brand} — ${s.strain}`; acc[k] = (acc[k] || 0) + 1; return acc; }, {});
  const topStrain = Object.entries(strainCounts).sort((a, b) => b[1] - a[1])[0];
  const todCounts = stash.reduce((acc, s) => { if (s.timeOfDay) acc[s.timeOfDay] = (acc[s.timeOfDay] || 0) + 1; return acc; }, {});
  const recent = [...stash].sort((a, b) => a.date.localeCompare(b.date)).slice(-10);
  const tempDist = HEAT_PROFILES.map(p => ({ ...p, count: tempCounts[p.name] || 0 }));
  const maxTempCount = Math.max(...tempDist.map(t => t.count), 1);

  return (
    <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div><h1 className="text-2xl font-light tracking-wide">Your Stats</h1><p className="text-zinc-500 text-sm mt-1">Based on {stash.length} logged sessions</p></div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Total Sessions', value: stash.length },
          { label: 'Day Streak', value: streak > 0 ? `${streak} 🔥` : '0' },
          { label: 'Total Time', value: Math.floor(totalTime / 60) > 0 ? `${Math.floor(totalTime / 60)}m` : `${totalTime}s` },
          { label: 'Avg Overall', value: avg('rating') + (avg('rating') !== '—' ? ' ★' : '') },
        ].map(({ label, value }) => (
          <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">{label}</p>
            <p className="text-2xl font-light">{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Average Ratings</p>
        {[{ key: 'vapor', label: 'Vapor' }, { key: 'taste', label: 'Taste' }, { key: 'potency', label: 'Potency' }, { key: 'rating', label: 'Overall' }].map(({ key, label }) => {
          const val = parseFloat(avg(key));
          return (
            <div key={key} className="flex items-center gap-3">
              <span className="text-xs text-zinc-400 uppercase tracking-widest font-bold w-16">{label}</span>
              <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden"><div className="h-full bg-white rounded-full" style={{ width: `${isNaN(val) ? 0 : (val / 5) * 100}%` }} /></div>
              <span className="text-xs text-zinc-400 font-bold w-6 text-right">{isNaN(val) ? '—' : val}</span>
            </div>
          );
        })}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-4">Temp Distribution</p>
        <div className="flex items-end gap-3 h-20">
          {tempDist.map(p => (
            <div key={p.name} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[9px] text-zinc-500 font-bold">{p.count}</span>
              <div className="w-full rounded-t-sm" style={{ height: `${(p.count / maxTempCount) * 56}px`, backgroundColor: p.hex, opacity: p.count === 0 ? 0.15 : 1 }} />
              <div className={`w-2 h-2 rounded-full ${p.color}`} />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {favTemp && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Fav Temp</p>
            <div className="flex items-center gap-2"><div className={`w-3 h-3 rounded-full ${HEAT_PROFILES.find(p => p.name === favTemp[0])?.color}`} /><span className="text-sm font-bold">{favTemp[0]}</span></div>
            <span className="text-[10px] text-zinc-600 mt-1 block">{favTemp[1]} times</span>
          </div>
        )}
        {topStrain && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Top Strain</p>
            <span className="text-sm font-bold leading-tight block">{topStrain[0]}</span>
            <span className="text-[10px] text-zinc-600 mt-1 block">{topStrain[1]} times</span>
          </div>
        )}
      </div>

      {Object.keys(todCounts).length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-4">Time of Day</p>
          <div className="space-y-3">
            {['Morning', 'Afternoon', 'Evening'].map(tod => {
              const count = todCounts[tod] || 0;
              return (
                <div key={tod} className="flex items-center gap-3">
                  <span className="text-xs text-zinc-400 font-bold w-20">{tod}</span>
                  <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden"><div className="h-full bg-white rounded-full" style={{ width: `${Math.round((count / stash.length) * 100)}%` }} /></div>
                  <span className="text-xs text-zinc-500 w-6 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {recent.length >= 3 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-4">Rating Trend (Last {recent.length})</p>
          <div className="flex items-end gap-1 h-16">
            {recent.map((s, i) => (
              <div key={i} className="flex-1">
                <div className="w-full rounded-t-sm bg-white" style={{ height: `${((s.rating || 0) / 5) * 48}px`, opacity: 0.4 + (i / recent.length) * 0.6 }} />
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2"><span className="text-[9px] text-zinc-700">Oldest</span><span className="text-[9px] text-zinc-700">Latest</span></div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// MAINTENANCE TAB
// ==========================================
function MaintenanceTab({ dabsSinceClean, limit, onCleanRequest, cleanHistory }) {
  const percentage = Math.min((dabsSinceClean / limit) * 100, 100);
  const needsCleaning = dabsSinceClean >= limit;
  let strokeColor = '#4ade80';
  if (percentage > 60) strokeColor = '#facc15';
  if (percentage >= 100) strokeColor = '#ef4444';
  const circumference = 283;
  const offset = circumference - (circumference * percentage) / 100;

  return (
    <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div><h1 className="text-2xl font-light tracking-wide">Peak Health</h1><p className="text-zinc-500 text-sm mt-1">Maintain your device for optimal flavor.</p></div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col items-center relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-40 h-40 blur-[100px] opacity-20 pointer-events-none" style={{ backgroundColor: strokeColor }} />
        <div className="relative w-48 h-48 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="transparent" stroke="#27272a" strokeWidth="4" />
            <circle cx="50" cy="50" r="45" fill="transparent" stroke={strokeColor} strokeWidth="4" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease-out, stroke 0.5s ease' }} />
          </svg>
          <div className="absolute flex flex-col items-center text-center">
            <span className="text-4xl font-light tracking-tighter">{dabsSinceClean}</span>
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1 font-bold">Sessions</span>
          </div>
        </div>
        <div className="mt-6 text-center">
          <h3 className="text-lg font-medium">{needsCleaning ? 'Time for an ISO Soak' : 'Chamber is Healthy'}</h3>
          <p className="text-sm text-zinc-400 mt-1 max-w-[250px]">{needsCleaning ? 'Your 3D Chamber has seen a lot of action. Drop it in 99% ISO.' : `About ${limit - dabsSinceClean} sessions left before a recommended cleaning.`}</p>
        </div>
        <button onClick={onCleanRequest} className={`mt-8 w-full py-4 rounded-xl font-bold tracking-widest uppercase text-[10px] transition-all ${needsCleaning ? 'bg-white text-black hover:bg-zinc-200' : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:text-white'}`}>
          {needsCleaning ? 'Log ISO Soak' : 'Cleaned it Early'}
        </button>
      </div>

      {cleanHistory.length > 0 && (
        <div>
          <h2 className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-4 px-2">Clean History</h2>
          <div className="space-y-2">
            {cleanHistory.slice(0, 5).map((entry, i) => (
              <div key={i} className="bg-zinc-900/50 border border-zinc-800/50 p-4 rounded-2xl flex justify-between items-center">
                <div className="flex items-center gap-3"><CheckCircle size={16} className="text-green-400" /><span className="text-sm font-medium">ISO Soak</span></div>
                <div className="text-right"><p className="text-[10px] text-zinc-400 font-bold">{entry.date}</p><p className="text-[9px] text-zinc-600 uppercase tracking-widest mt-0.5">{entry.sessions} sessions prior</p></div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-4 px-2">Deep Clean Guide</h2>
        <div className="space-y-3">
          {[
            { step: 1, title: 'Prep Device', body: 'Power off your Peak. Gently twist and pull to remove the glass and chamber from the base.' },
            { step: 2, title: 'ISO Soak', body: 'Submerge the chamber and glass in 99% isopropyl alcohol for 20–30 mins. Never use water on the chamber.' },
            { step: 3, title: 'Clean Base', body: 'Use a cotton swab dipped in ISO to gently clean the gold connection threads on the base.' },
            { step: 4, title: 'Dry & Reassemble', body: 'Allow all parts to air dry completely. Reattach and run a dry cycle on low heat before use.' }
          ].map(({ step, title, body }) => (
            <div key={step} className="bg-zinc-900/50 border border-zinc-800/50 p-4 rounded-2xl flex gap-4">
              <div className="w-8 h-8 rounded-full bg-black border border-zinc-800 flex items-center justify-center flex-shrink-0"><span className="text-xs font-bold text-zinc-400">{step}</span></div>
              <div><h3 className="text-sm font-medium text-white mb-1">{title}</h3><p className="text-xs text-zinc-400 leading-relaxed">{body}</p></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ADD STASH MODAL
// ==========================================
function AddStashModal({ onClose, onSave }) {
  const [formData, setFormData] = useState({ brand: '', strain: '', classification: 'Hybrid', type: 'Live Rosin', bestTemp: 'Green', rating: 0, vapor: 0, taste: 0, potency: 0, notes: '' });
  const valid = formData.brand.trim() && formData.strain.trim();
  const handleSave = () => {
    if (!valid) return;
    const selectedProfile = HEAT_PROFILES.find(p => p.name === formData.bestTemp);
    onSave({ ...formData, finalTempF: selectedProfile ? selectedProfile.baseF : null, date: new Date().toISOString().split('T')[0] });
  };

  return (
    <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-md p-6 flex flex-col animate-in fade-in duration-200">
      <div className="flex justify-between items-center mb-8 pt-4">
        <h2 className="text-xl font-light tracking-wide">Manual Log</h2>
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-full text-zinc-400 hover:text-white transition-colors"><X size={20} /></button>
      </div>
      <div className="space-y-6 flex-1 overflow-y-auto pb-20 pr-1">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Brand *</label><input type="text" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors" value={formData.brand} onChange={e => setFormData(p => ({ ...p, brand: e.target.value }))} /></div>
          <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Strain *</label><input type="text" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors" value={formData.strain} onChange={e => setFormData(p => ({ ...p, strain: e.target.value }))} /></div>
        </div>
        <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Classification</label>
          <div className="grid grid-cols-3 gap-2">{['Indica', 'Hybrid', 'Sativa'].map(cls => (<button key={cls} onClick={() => setFormData(p => ({ ...p, classification: cls }))} className={`py-3 rounded-xl text-xs font-semibold tracking-wider uppercase transition-colors border ${formData.classification === cls ? 'bg-white text-black border-white' : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-zinc-600'}`}>{cls}</button>))}</div>
        </div>
        <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Type</label>
          <select className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white appearance-none focus:border-white focus:outline-none transition-colors" value={formData.type} onChange={e => setFormData(p => ({ ...p, type: e.target.value }))}>
            {EXTRACT_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
          </select>
        </div>
        <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-3 block">Ideal Peak Setting</label>
          <div className="grid grid-cols-4 gap-3">{HEAT_PROFILES.map(profile => (<button key={profile.name} onClick={() => setFormData(p => ({ ...p, bestTemp: profile.name }))} className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${formData.bestTemp === profile.name ? 'border-white bg-zinc-800' : 'border-zinc-800 bg-zinc-900 text-zinc-500 hover:border-zinc-600'}`}><div className={`w-3 h-3 rounded-full mb-2 ${profile.color}`} /><span className="text-[10px] uppercase tracking-widest font-bold">{profile.name}</span></button>))}</div>
        </div>
        <div className="space-y-4">
          {[{ key: 'vapor', label: 'Vapor Quality' }, { key: 'taste', label: 'Taste / Terps' }, { key: 'potency', label: 'Potency' }, { key: 'rating', label: 'Overall Rating' }].map(metric => (
            <div key={metric.key}><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">{metric.label}</label>
              <div className="flex gap-2">{[1,2,3,4,5].map(star => (<button key={star} onClick={() => setFormData(p => ({ ...p, [metric.key]: star }))} className="p-2 active:scale-90 transition-transform"><Star size={24} className={star <= formData[metric.key] ? 'fill-white text-white' : 'text-zinc-700'} /></button>))}</div>
            </div>
          ))}
        </div>
        <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Notes</label>
          <textarea rows={2} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white resize-none focus:border-white focus:outline-none transition-colors" value={formData.notes} onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))} />
        </div>
        <button onClick={handleSave} className={`w-full py-4 rounded-xl font-bold tracking-widest uppercase text-xs transition-colors mt-4 ${valid ? 'bg-white text-black hover:bg-zinc-200' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'}`}>Save to Stash</button>
      </div>
    </div>
  );
}

// ==========================================
// STASH DETAIL MODAL
// ==========================================
function StashDetailModal({ item, onClose, onRepeat, onDelete }) {
  const tempProfile = HEAT_PROFILES.find(p => p.name === item.bestTemp);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col animate-in fade-in duration-200">
      <div className="flex justify-between items-center px-6 pt-8 pb-4">
        <h2 className="text-xl font-light tracking-widest uppercase">Sesh Log</h2>
        <div className="flex items-center gap-2">
          <button onClick={() => setConfirmDelete(true)} className="p-2 bg-zinc-900 rounded-full text-zinc-600 hover:text-red-400 transition-colors"><Trash2 size={16} /></button>
          <button onClick={onClose} className="p-2 bg-zinc-900 rounded-full text-zinc-400 hover:text-white transition-colors"><X size={20} /></button>
        </div>
      </div>

      {confirmDelete && (
        <div className="absolute inset-0 z-50 bg-black/80 flex items-end justify-center p-6">
          <div className="w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
            <p className="text-sm text-white font-medium mb-2">Delete this log?</p>
            <p className="text-xs text-zinc-500 mb-6">This can't be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(false)} className="flex-1 py-3 rounded-xl border border-zinc-700 text-zinc-400 text-xs uppercase tracking-widest font-bold">Cancel</button>
              <button onClick={() => onDelete(item.id)} className="flex-1 py-3 rounded-xl bg-red-500 text-white text-xs uppercase tracking-widest font-bold">Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-6 pb-10 space-y-5">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">{item.brand}</p>
          <h3 className="text-2xl font-medium mb-1">{item.strain}</h3>
          <div className="flex gap-2"><span className="text-sm text-zinc-500">{item.classification}</span><span className="text-zinc-700">•</span><span className="text-sm text-zinc-500">{item.type}</span></div>
        </div>

        {item.isGlobbing && item.strain2 && (
          <div className="bg-zinc-900/60 border border-purple-900/40 rounded-2xl p-4">
            <p className="text-[10px] text-purple-400 uppercase tracking-widest font-bold mb-2">Mixed With</p>
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">{item.brand2}</p>
            <p className="text-base font-medium mt-0.5">{item.strain2}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Temp</p>
            {tempProfile && <div className="flex items-center gap-2"><div className={`w-3 h-3 rounded-full ${tempProfile.color}`} /><span className="text-sm font-bold">{tempProfile.name}</span></div>}
            {item.finalTempF && <p className="text-xl font-light mt-1">{item.finalTempF}°F</p>}
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Duration</p>
            <div className="flex items-center gap-2"><Clock size={14} className="text-zinc-400" /><span className="text-sm font-bold text-zinc-300">{item.duration > 0 ? `${Math.floor(item.duration / 60) > 0 ? `${Math.floor(item.duration / 60)}m ` : ''}${item.duration % 60}s` : '—'}</span></div>
            <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold mt-2">{item.date}</p>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Ratings</p>
          {[{ key: 'vapor', label: 'Vapor' }, { key: 'taste', label: 'Taste' }, { key: 'potency', label: 'Potency' }, { key: 'rating', label: 'Overall' }].map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-xs text-zinc-400 uppercase tracking-widest font-bold w-20">{label}</span>
              <div className="flex gap-1">{[...Array(5)].map((_, i) => <Star key={i} size={14} className={i < (item[key] || 0) ? 'fill-white text-white' : 'text-zinc-700'} />)}</div>
            </div>
          ))}
        </div>

        {item.notes && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Notes</p>
            <p className="text-sm text-zinc-300 leading-relaxed italic">"{item.notes}"</p>
          </div>
        )}
      </div>

      <div className="px-6 pb-8 pt-2">
        <button onClick={() => onRepeat(item)} className="w-full py-5 rounded-2xl bg-white text-black font-bold tracking-widest uppercase text-xs hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2">
          <Flame size={16} className="fill-black" /> Repeat This Sesh
        </button>
      </div>
    </div>
  );
}

// ==========================================
// PROFILE TAB
// ==========================================
function ProfileTab({ profile, onSave, stash, streak, dabsSinceClean }) {
  const [editing, setEditing] = useState(!profile.name);
  const [form, setForm] = useState({ ...profile });
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  const DEVICES = ['Peak', 'Peak Pro', 'Peak Pro 3D Chamber', 'Peak Pro XL', 'Other'];

  const handleSave = () => {
    onSave({ ...form });
    setEditing(false);
  };

  const handleAvatarUpload = (e, isEdit = false) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      if (isEdit) {
        setForm(p => ({ ...p, avatar: dataUrl }));
      } else {
        // Save directly to profile when uploading from view mode
        onSave({ ...profile, avatar: dataUrl });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setForm(p => ({ ...p, avatar: '' }));
  };

  const totalSessions = stash.length;
  const avgRating = stash.length ? (stash.reduce((a, b) => a + (b.rating || 0), 0) / stash.filter(s => s.rating > 0).length || 0).toFixed(1) : '—';
  const favProfile = HEAT_PROFILES.find(p => p.name === profile.favTemp) || HEAT_PROFILES[1];
  const initials = profile.name ? profile.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '??';

  if (editing) {
    return (
      <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-light tracking-wide">{profile.name ? 'Edit Profile' : 'Set Up Profile'}</h1>
          {profile.name && <button onClick={() => setEditing(false)} className="p-2 bg-zinc-900 rounded-full text-zinc-400 hover:text-white transition-colors"><X size={18} /></button>}
        </div>

        {/* Avatar upload in edit mode */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-zinc-800 border-2 border-zinc-700 flex items-center justify-center">
              {form.avatar ? (
                <img src={form.avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span style={{ fontFamily: "'Bebas Neue', Impact, sans-serif", fontSize: '28px', color: 'white', letterSpacing: '0.05em' }}>
                  {form.name ? form.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '??'}
                </span>
              )}
            </div>
            {/* Camera overlay button */}
            <button onClick={() => editFileInputRef.current?.click()}
              className="absolute bottom-0 right-0 w-8 h-8 bg-white text-black rounded-full flex items-center justify-center shadow-lg hover:bg-zinc-200 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
            </button>
            <input ref={editFileInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleAvatarUpload(e, true)} />
          </div>
          <div className="flex gap-3">
            <button onClick={() => editFileInputRef.current?.click()} className="text-xs text-zinc-400 uppercase tracking-widest font-bold hover:text-white transition-colors">
              {form.avatar ? 'Change Photo' : 'Upload Photo'}
            </button>
            {form.avatar && (
              <button onClick={handleRemoveAvatar} className="text-xs text-red-500/70 uppercase tracking-widest font-bold hover:text-red-400 transition-colors">
                Remove
              </button>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Display Name *</label>
            <input type="text" placeholder="e.g. DabKing420" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors"
              value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          </div>

          <div>
            <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Location</label>
            <input type="text" placeholder="e.g. Denver, CO" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors"
              value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
          </div>

          <div>
            <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Device</label>
            <div className="grid grid-cols-2 gap-2">
              {DEVICES.map(d => (
                <button key={d} onClick={() => setForm(p => ({ ...p, device: d }))}
                  className={`py-3 px-3 rounded-xl text-xs font-semibold tracking-wide uppercase transition-colors border text-left ${form.device === d ? 'bg-white text-black border-white' : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-zinc-600'}`}>{d}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Preferred Temp</label>
            <div className="grid grid-cols-4 gap-2">
              {HEAT_PROFILES.map(p => (
                <button key={p.name} onClick={() => setForm(f => ({ ...f, favTemp: p.name }))}
                  className={`flex flex-col items-center py-3 rounded-xl border transition-all ${form.favTemp === p.name ? 'border-white bg-zinc-800' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-600'}`}>
                  <div className={`w-3 h-3 rounded-full mb-1 ${p.color}`} />
                  <span className="text-[10px] uppercase tracking-widest font-bold">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Bio</label>
            <textarea rows={3} placeholder="Tell us about your dab game..." className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white resize-none focus:border-white focus:outline-none transition-colors"
              value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} />
          </div>
        </div>

        <button onClick={handleSave} disabled={!form.name.trim()}
          className={`w-full py-5 rounded-2xl font-bold tracking-widest uppercase transition-colors ${form.name.trim() ? 'bg-white text-black hover:bg-zinc-200' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'}`}>
          Save Profile
        </button>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Hidden file input for view mode quick upload */}
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleAvatarUpload(e, false)} />

      {/* Hero section */}
      <div className="bg-zinc-900 border-b border-zinc-800 p-8 flex flex-col items-center relative">
        <button onClick={() => setEditing(true)} className="absolute top-6 right-6 p-2 bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors">
          <Edit2 size={16} />
        </button>

        {/* Avatar with tap-to-change */}
        <div className="relative mb-4">
          <div onClick={() => fileInputRef.current?.click()} className="w-24 h-24 rounded-full overflow-hidden bg-zinc-800 border-2 flex items-center justify-center cursor-pointer group" style={{ borderColor: favProfile.hex }}>
            {profile.avatar ? (
              <>
                <img src={profile.avatar} alt="Profile" className="w-full h-full object-cover" />
                <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                    <circle cx="12" cy="13" r="4"/>
                  </svg>
                </div>
              </>
            ) : (
              <span style={{ fontFamily: "'Bebas Neue', Impact, sans-serif", fontSize: '28px', color: 'white', letterSpacing: '0.05em' }}>{initials}</span>
            )}
          </div>
          {/* Camera badge */}
          <div onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 w-7 h-7 bg-white text-black rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:bg-zinc-200 transition-colors">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
          </div>
        </div>

        <h2 className="text-2xl font-light tracking-wide mb-1">{profile.name}</h2>
        {profile.location && <p className="text-zinc-500 text-sm mb-2">📍 {profile.location}</p>}
        <div className="flex items-center gap-2 mb-3">
          <div className={`w-2 h-2 rounded-full ${favProfile.color}`} />
          <span className="text-xs text-zinc-400 font-bold uppercase tracking-widest">{profile.device} · {profile.favTemp}</span>
        </div>
        {profile.bio && <p className="text-zinc-400 text-sm text-center leading-relaxed max-w-xs italic">"{profile.bio}"</p>}
        <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold mt-3">Member since {profile.memberSince}</p>
      </div>

      {/* Stats cards */}
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Sessions', value: totalSessions },
            { label: 'Streak', value: streak > 0 ? `${streak}🔥` : '0' },
            { label: 'Avg Rating', value: avgRating !== 'NaN' ? avgRating : '—' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col items-center text-center">
              <p className="text-xl font-light">{value}</p>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Preferred temp badge */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">Preferred Setting</p>
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${favProfile.color}`} />
              <span className="text-lg font-light">{favProfile.name} — {favProfile.baseF}°F</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: favProfile.hex + '20', border: `1px solid ${favProfile.hex}40` }}>
            <Flame size={18} style={{ color: favProfile.hex }} />
          </div>
        </div>

        {/* Device */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">Device</p>
            <p className="text-base font-medium">Puffco {profile.device}</p>
          </div>
          <span className="text-2xl">🔋</span>
        </div>

        {/* Dab counter */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">Sessions Since Last Clean</p>
            <p className="text-base font-medium">{dabsSinceClean} dabs</p>
          </div>
          <Wrench size={20} className="text-zinc-500" />
        </div>

        {/* Edit button */}
        <button onClick={() => setEditing(true)} className="w-full py-4 rounded-2xl border border-zinc-700 text-zinc-400 text-xs uppercase tracking-widest font-bold hover:text-white hover:border-zinc-500 transition-colors flex items-center justify-center gap-2">
          <Edit2 size={14} /> Edit Profile
        </button>
      </div>
    </div>
  );
}
function RepeatSessionOverlay({ item, onClose, onComplete }) {
  const originalProfile = HEAT_PROFILES.find(p => p.name === item.bestTemp) || HEAT_PROFILES[1];
  const [phase, setPhase] = useState('heating');
  const [timeLeft, setTimeLeft] = useState(30);
  const [totalDuration, setTotalDuration] = useState(0);
  const [boosts, setBoosts] = useState(0);
  const finalSessionRef = useRef(null);
  const [ratingData, setRatingData] = useState({ vapor: 0, taste: 0, potency: 0, rating: 0, notes: '' });
  const triggerHaptic = (pattern) => { if (navigator.vibrate) navigator.vibrate(pattern); };
  const effectiveTempF = (item.finalTempF || originalProfile.baseF) + (boosts * 18);
  const activeProfile = getProfileForTemp(effectiveTempF);
  const startInhale = () => { triggerHaptic([200, 100, 200]); setPhase('active'); setTimeLeft(30); setTotalDuration(0); };
  const extendTime = () => { triggerHaptic([30]); setTimeLeft(p => p + 30); };
  const boostTemp = () => { triggerHaptic([40, 40]); setBoosts(p => p + 1); };
  const handleEndSession = useCallback(() => {
    triggerHaptic([500]);
    const finalTempF = (item.finalTempF || originalProfile.baseF) + (boosts * 18);
    const finalProfile = getProfileForTemp(finalTempF);
    finalSessionRef.current = { brand: item.brand, strain: item.strain, classification: item.classification, type: item.type, isGlobbing: item.isGlobbing || false, brand2: item.brand2 || '', strain2: item.strain2 || '', classification2: item.classification2 || '', type2: item.type2 || '', finalTempF, duration: totalDuration, selectedTemp: finalProfile };
    setPhase('rating');
  }, [boosts, item, originalProfile, totalDuration]);

  useEffect(() => {
    if (phase !== 'active') return;
    if (timeLeft <= 0) { handleEndSession(); return; }
    const timer = setTimeout(() => { setTimeLeft(p => p - 1); setTotalDuration(p => p + 1); }, 1000);
    return () => clearTimeout(timer);
  }, [phase, timeLeft, handleEndSession]);

  const finalizeSession = () => { const fs = finalSessionRef.current; if (!fs) return; onComplete(fs, fs.selectedTemp, ratingData); };

  return (
    <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center animate-in fade-in duration-300">
      <div className={`absolute inset-0 opacity-20 transition-colors duration-700 pointer-events-none animate-pulse ${activeProfile.color}`} />
      <div className="relative z-10 w-full px-8 flex flex-col h-full pt-16 pb-10 overflow-y-auto">
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl px-4 py-3 mb-8 flex items-center justify-between">
          <div><p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">{item.brand}</p><p className="text-sm font-medium">{item.strain}</p></div>
          <div className="flex items-center gap-2"><div className={`w-2 h-2 rounded-full ${originalProfile.color}`} /><span className="text-xs text-zinc-400 font-bold">{item.finalTempF || originalProfile.baseF}°F</span></div>
        </div>

        {phase === 'heating' && (
          <div className="flex flex-col items-center justify-center flex-1 animate-in zoom-in-95 duration-500">
            <div className="relative w-56 h-56 flex items-center justify-center mb-8">
              <div className={`absolute inset-0 rounded-full border-4 ${originalProfile.border} opacity-50 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]`} />
              <div className={`w-44 h-44 rounded-full flex flex-col items-center justify-center bg-zinc-950 border-2 ${originalProfile.border} ${originalProfile.text}`} style={{ boxShadow: `0 0 50px ${originalProfile.hex}40` }}>
                <Flame size={48} className="animate-pulse" style={{ filter: `drop-shadow(0 0 10px ${originalProfile.hex})` }} />
                <span className="text-xs text-zinc-400 uppercase tracking-widest mt-2">Heating...</span>
              </div>
            </div>
            <p className="text-zinc-400 text-sm mb-10 animate-pulse">Wait for the double buzz...</p>
            <div className="flex flex-col w-full gap-3">
              <button onClick={startInhale} className="w-full py-4 rounded-2xl bg-white text-black text-xs uppercase tracking-widest font-bold hover:bg-zinc-200 transition-colors">Start Inhale Timer</button>
              <button onClick={onClose} className="w-full py-3 rounded-full border border-zinc-700 text-zinc-400 text-xs uppercase tracking-widest hover:text-white transition-colors">Cancel</button>
            </div>
          </div>
        )}

        {phase === 'active' && (
          <div className="flex flex-col items-center justify-center flex-1 animate-in zoom-in-95 duration-500">
            <div className="relative w-56 h-56 flex items-center justify-center mb-6">
              <div className={`absolute inset-0 rounded-full border-4 ${activeProfile.border} opacity-50 animate-[ping_4s_cubic-bezier(0,0,0.2,1)_infinite] transition-colors duration-700`} />
              <div className={`w-44 h-44 rounded-full flex flex-col items-center justify-center bg-zinc-950 border-2 ${activeProfile.border} ${activeProfile.text} transition-colors duration-700`} style={{ boxShadow: `0 0 60px ${activeProfile.hex}60` }}>
                <span className={`text-6xl font-light ${activeProfile.text}`} style={{ filter: `drop-shadow(0 0 12px ${activeProfile.hex})` }}>{timeLeft}</span>
                <span className="text-xs text-zinc-400 uppercase tracking-widest mt-1">{activeProfile.name} • {effectiveTempF}°F</span>
              </div>
            </div>
            {activeProfile.name !== originalProfile.name && (
              <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border ${activeProfile.border} bg-zinc-950 mb-4 animate-in fade-in duration-500`}>
                <div className={`w-2 h-2 rounded-full ${activeProfile.color}`} />
                <span className={`text-[10px] font-bold uppercase tracking-widest ${activeProfile.text}`}>Boosted to {activeProfile.name}</span>
              </div>
            )}
            <div className="flex w-full gap-2 mt-4">
              <button onClick={extendTime} className="flex-1 py-4 rounded-2xl border border-zinc-700 bg-zinc-900 text-white text-[10px] uppercase tracking-widest font-bold flex flex-col items-center justify-center gap-1 hover:bg-zinc-800 transition-colors"><Clock size={16} /> +30s</button>
              <button onClick={boostTemp} className="flex-1 py-4 rounded-2xl border border-zinc-700 bg-zinc-900 text-white text-[10px] uppercase tracking-widest font-bold flex flex-col items-center justify-center gap-1 hover:bg-zinc-800 transition-colors"><Flame size={16} className={activeProfile.text} /> +18°F</button>
              <button onClick={handleEndSession} className="flex-1 py-4 rounded-2xl bg-white text-black text-[10px] uppercase tracking-widest font-bold flex flex-col items-center justify-center gap-1 hover:bg-zinc-200 transition-colors"><Power size={16} /> End</button>
            </div>
          </div>
        )}

        {phase === 'rating' && (
          <div className="w-full flex flex-col flex-1 animate-in slide-in-from-right duration-500">
            <h2 className="text-2xl font-light tracking-widest mb-2 uppercase text-center">Rate This Sesh</h2>
            <p className="text-zinc-500 text-sm mb-6 text-center">How did it compare?</p>
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 mb-6">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-3">Previous Ratings</p>
              <div className="grid grid-cols-2 gap-2">
                {[{ key: 'vapor', label: 'Vapor' }, { key: 'taste', label: 'Taste' }, { key: 'potency', label: 'Potency' }, { key: 'rating', label: 'Overall' }].map(({ key, label }) => (
                  <div key={key} className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-600 uppercase tracking-widest w-14">{label}</span>
                    <div className="flex gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} size={10} className={i < (item[key] || 0) ? 'fill-zinc-400 text-zinc-400' : 'text-zinc-700'} />)}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-5 flex-1 overflow-y-auto pb-4">
              {[{ key: 'vapor', label: 'Vapor Quality' }, { key: 'taste', label: 'Taste / Terps' }, { key: 'potency', label: 'Potency' }, { key: 'rating', label: 'Overall Rating' }].map(metric => (
                <div key={metric.key}><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">{metric.label}</label>
                  <div className="flex gap-2">{[1,2,3,4,5].map(star => (<button key={star} onClick={() => setRatingData(p => ({ ...p, [metric.key]: star }))} className="p-1 active:scale-90 transition-transform"><Star size={26} className={star <= ratingData[metric.key] ? 'fill-white text-white' : 'text-zinc-700'} /></button>))}</div>
                </div>
              ))}
              <div><label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2 block">Notes</label>
                <textarea rows={3} placeholder="Any differences from last time?" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white resize-none focus:border-white focus:outline-none transition-colors" value={ratingData.notes} onChange={e => setRatingData(p => ({ ...p, notes: e.target.value }))} />
              </div>
            </div>
            <button onClick={finalizeSession} className="w-full py-5 rounded-2xl bg-white text-black font-bold tracking-widest uppercase mt-4 hover:bg-zinc-200 transition-colors">Save Session</button>
            <button onClick={finalizeSession} className="w-full py-4 text-xs text-zinc-500 uppercase tracking-widest font-bold mt-2 hover:text-white transition-colors">Skip Rating</button>
          </div>
        )}
      </div>
    </div>
  );
}