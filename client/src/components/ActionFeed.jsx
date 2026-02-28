import React, { useEffect, useRef } from 'react';

const ActionFeed = ({ transactions }) => {
    const feedRef = useRef(null);

    useEffect(() => {
        // Scroll to top when new transaction arrives
        if (feedRef.current) {
            feedRef.current.scrollTop = 0;
        }
    }, [transactions]);

    return (
        <div className="h-full flex flex-col bg-[rgba(5,5,16,0.6)] backdrop-blur-md border-[0.5px] border-monad-cyan/20 rounded-2xl p-4 shadow-[0_0_30px_rgba(0,0,0,0.8)]">
            <div className="flex justify-between items-center mb-4 border-b border-monad-cyan/20 pb-3">
                <h2 className="text-sm font-heading tracking-[0.2em] text-monad-cyan flex items-center gap-2">
                    <span className="animate-pulse">🔴</span> CANLI İŞLEMLER
                </h2>
            </div>

            <div
                ref={feedRef}
                className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar"
            >
                {transactions.length === 0 ? (
                    <div className="text-gray-500 font-mono text-xs opacity-50 flex h-full items-center justify-center text-center">
                        Zincir üzerinde işlem bekleniyor...
                    </div>
                ) : (
                    transactions.map((tx, idx) => {
                        let color = "text-monad-cyan";
                        if (["STRIKE", "ROBBERY", "PROTEST", "EMERGENCY", "HALT", "BLACKOUT"].includes(tx.action)) {
                            color = "text-monad-red";
                        } else if (tx.action === "PATROL") {
                            color = "text-monad-blue";
                        } else if (tx.action === "HEAL") {
                            color = "text-monad-green";
                        } else if (tx.action === "PRODUCE" || tx.action === "ADJUST") {
                            color = "text-monad-yellow";
                        }

                        return (
                            <div
                                key={tx.id || idx}
                                className={`p-3 rounded-lg bg-black/40 border-l-[3px] ${color.replace('text', 'border')} animate-[slideIn_0.3s_ease-out] relative shadow-[0_0_15px_rgba(0,0,0,0.5)] hover:bg-white/5 transition-colors`}
                                style={{
                                    animationName: 'slideIn',
                                    animationDuration: '0.3s'
                                }}
                            >
                                <div className="text-[9px] text-gray-500 font-mono mb-1.5 flex justify-between tracking-widest uppercase">
                                    <span>TX: {tx.hash?.substring(0, 10)}...</span>
                                    <span className={color}>{tx.action}</span>
                                </div>
                                <div className={`text-xs font-mono leading-relaxed ${color} opacity-90`}>
                                    {tx.description}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px); filter: blur(5px); }
          to { opacity: 1; transform: translateX(0); filter: blur(0); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 229, 255, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 229, 255, 0.6);
        }
      `}} />
        </div>
    );
};

export default ActionFeed;
