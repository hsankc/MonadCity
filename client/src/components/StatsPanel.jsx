import React from 'react';

const StatsPanel = ({ cityState }) => {
    if (!cityState) return null;

    return (
        <div className="flex gap-4 w-full h-full p-2 items-center justify-around z-50">

            {/* POWER (Blitz) */}
            <div className="flex flex-col items-center w-32 relative group">
                <div className="absolute inset-0 bg-monad-yellow/5 rounded-xl blur-xl group-hover:bg-monad-yellow/20 transition-all"></div>
                <div className="text-xl mb-1 opacity-90 drop-shadow-[0_0_10px_rgba(255,220,0,0.8)]">⚡</div>
                <div className="text-[10px] text-monad-yellow font-heading tracking-[0.2em] mb-1 font-bold">GÜÇ (BLITZ)</div>
                <div className="text-2xl text-white font-mono font-bold tracking-wider">{cityState.power.toLocaleString()}</div>
            </div>

            <div className="w-[1px] h-8 bg-white/10"></div>

            {/* HAPPINESS */}
            <div className="flex flex-col items-center w-28">
                <div className="text-xl mb-1 opacity-80">😊</div>
                <div className="text-[10px] text-gray-500 font-heading tracking-[0.2em] mb-1">MİLLİ İRADE</div>
                <div className={`text-xl font-mono ${cityState.happiness < 40 ? 'text-monad-red' : 'text-white'}`}>{cityState.happiness}</div>
                <div className="w-full h-1.5 bg-black/50 mt-2 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-monad-green rounded-full shadow-[0_0_10px_rgba(0,255,136,0.8)]" style={{ width: `${cityState.happiness}%` }}></div>
                </div>
            </div>

            <div className="w-[1px] h-8 bg-white/10"></div>

            {/* SECURITY */}
            <div className="flex flex-col items-center w-28">
                <div className="text-xl mb-1 opacity-80">🛡️</div>
                <div className="text-[10px] text-gray-500 font-heading tracking-[0.2em] mb-1">GÜVENLİK</div>
                <div className={`text-xl font-mono ${cityState.securityLevel < 40 ? 'text-monad-red' : 'text-white'}`}>{cityState.securityLevel}</div>
                <div className="w-full h-1.5 bg-black/50 mt-2 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-monad-blue rounded-full shadow-[0_0_10px_rgba(30,144,255,0.8)]" style={{ width: `${cityState.securityLevel}%` }}></div>
                </div>
            </div>

            <div className="w-[1px] h-8 bg-white/10"></div>

            {/* HEALTH */}
            <div className="flex flex-col items-center w-28">
                <div className="text-xl mb-1 opacity-80">🏥</div>
                <div className="text-[10px] text-gray-500 font-heading tracking-[0.2em] mb-1">SAĞLIK</div>
                <div className={`text-xl font-mono ${cityState.health < 40 ? 'text-monad-red' : 'text-white'}`}>{cityState.health}</div>
                <div className="w-full h-1.5 bg-black/50 mt-2 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-monad-cyan rounded-full shadow-[0_0_10px_rgba(0,229,255,0.8)]" style={{ width: `${cityState.health}%` }}></div>
                </div>
            </div>

            <div className="w-[1px] h-8 bg-white/10"></div>

            {/* INFRASTRUCTURE */}
            <div className="flex flex-col items-center w-28">
                <div className="text-xl mb-1 opacity-80">🏗️</div>
                <div className="text-[10px] text-gray-500 font-heading tracking-[0.2em] mb-1">ALTYAPI</div>
                <div className={`text-xl font-mono ${cityState.infrastructure < 40 ? 'text-monad-red' : 'text-white'}`}>{cityState.infrastructure}</div>
                <div className="w-full h-1.5 bg-black/50 mt-2 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-monad-purple rounded-full shadow-[0_0_10px_rgba(157,0,255,0.8)]" style={{ width: `${cityState.infrastructure}%` }}></div>
                </div>
            </div>

        </div>
    );
};

export default StatsPanel;
