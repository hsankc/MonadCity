import React, { useEffect, useState } from 'react';

const API_BASE = "http://localhost:3001/api";

const Leaderboard = () => {
    const [players, setPlayers] = useState([]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await fetch(`${API_BASE}/leaderboard`);
                const data = await res.json();
                if (data.success) {
                    setPlayers(data.leaderboard);
                }
            } catch (err) {
                console.error("Leaderboard error:", err);
            }
        };

        fetchLeaderboard();
        const interval = setInterval(fetchLeaderboard, 5000); // refresh every 5s
        return () => clearInterval(interval);
    }, []);

    if (players.length === 0) return null;

    return (
        <div className="bg-[#050510]/80 backdrop-blur-md rounded-2xl border border-white/5 p-5 shadow-[0_0_30px_rgba(0,0,0,0.5)] w-full relative overflow-hidden">
            {/* Ambient background */}
            <div className="absolute top-[-50px] right-[-50px] w-32 h-32 bg-monad-cyan/10 rounded-full blur-[40px] pointer-events-none"></div>

            <h3 className="text-[11px] font-heading tracking-[0.2em] text-monad-cyan border-b border-white/10 pb-3 mb-4 uppercase flex items-center gap-2">
                🏆 Güç Sıralaması
            </h3>

            <div className="flex flex-col gap-2 relative z-10">
                {players.slice(0, 10).map((p, i) => {
                    const isTop3 = i < 3;
                    const rankColor = i === 0 ? 'text-monad-yellow' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-gray-500';
                    const activeBg = p.isPlayer ? 'bg-monad-cyan/20 border-monad-cyan/40 scale-[1.02] shadow-[0_0_15px_rgba(0,229,255,0.2)]' : 'bg-transparent border-transparent hover:bg-white/5';

                    return (
                        <div key={p.id} className={`flex items-center justify-between py-1.5 px-3 rounded-lg border transition-all ${activeBg} ${p.isPlayer ? 'font-bold' : ''}`}>
                            <div className="flex items-center gap-3">
                                <span className={`text-[10px] sm:text-xs font-mono font-bold w-4 text-center ${rankColor}`}>{p.rank}.</span>
                                <span className={`text-xs sm:text-sm font-heading tracking-wider truncate max-w-[120px] sm:max-w-none ${p.isPlayer ? 'text-monad-cyan' : 'text-gray-300'}`}>{p.name}</span>
                            </div>
                            <div className={`text-xs sm:text-sm font-mono tracking-widest ${isTop3 ? 'text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]' : 'text-gray-400'}`}>
                                {p.power.toLocaleString()} <span className="text-[9px] text-monad-yellow">BLITZ</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Leaderboard;
