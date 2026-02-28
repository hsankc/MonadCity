import React from 'react';

const CitizensPanel = ({ citizens, onClose }) => {
    if (!citizens || citizens.length === 0) return null;

    // Ortalamalar
    const avgHappiness = Math.round(citizens.reduce((sum, c) => sum + c.happiness, 0) / citizens.length);

    // Kategori Dağılımı
    const sectors = citizens.reduce((acc, c) => {
        acc[c.sector] = (acc[c.sector] || 0) + 1;
        return acc;
    }, {});

    return (
        <div className="absolute inset-0 z-[70] flex items-center justify-center bg-[#050510]/95 backdrop-blur-xl p-4 transition-all">
            <div className="w-full max-w-7xl h-[85vh] border border-monad-cyan/30 shadow-[0_0_80px_rgba(0,229,255,0.15)] bg-[#0a0a1e]/90 flex flex-col rounded-3xl overflow-hidden relative">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10 bg-black/40 relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-monad-cyan to-transparent opacity-50"></div>
                    <div>
                        <h2 className="text-2xl font-heading text-white tracking-[0.2em] flex items-center gap-3">
                            <span className="text-monad-cyan">👥</span> DİJİTAL KALINTILAR AĞI
                        </h2>
                        <div className="text-xs font-mono text-gray-400 mt-1 uppercase tracking-widest">
                            {citizens.length} Aktif Bağlantı / Ortalama Milli İrade: <span className={avgHappiness > 50 ? 'text-monad-green' : 'text-monad-red'}>{avgHappiness}%</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-3 rounded-xl border border-white/10 shrink-0">
                        ✕ KAPAT
                    </button>
                </div>

                {/* Grid View */}
                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-monad-cyan/30 scrollbar-track-transparent">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {citizens.map((citizen) => {
                            const isHappy = citizen.happiness > 60;
                            const isSad = citizen.happiness < 40;
                            const moodColor = isHappy ? 'text-monad-green' : isSad ? 'text-monad-red' : 'text-monad-yellow';
                            const moodBg = isHappy ? 'bg-monad-green/10 border-monad-green/30' : isSad ? 'bg-monad-red/10 border-monad-red/30' : 'bg-monad-yellow/10 border-monad-yellow/30';

                            return (
                                <div key={citizen.id} className={`p-4 rounded-xl border ${moodBg} backdrop-blur-sm hover:scale-105 transition-transform flex flex-col gap-2 group cursor-default`}>
                                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                                        <div className="font-heading text-sm text-white tracking-wider truncate" title={citizen.name}>{citizen.name}</div>
                                        <div className={`text-xs font-mono font-bold ${moodColor}`}>{citizen.happiness}%</div>
                                    </div>
                                    <div className="text-[10px] uppercase font-mono tracking-widest text-gray-400 truncate mt-1">
                                        {citizen.job}
                                    </div>
                                    <div className="text-[9px] text-gray-500 font-mono tracking-widest flex items-center justify-between mt-auto">
                                        <span>SEKTÖR:</span>
                                        <span className="text-white bg-white/5 px-2 py-0.5 rounded text-[8px]">{citizen.sector}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default CitizensPanel;
