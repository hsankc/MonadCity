import React from 'react';

const agentsList = [
    { id: 'ENERGY', name: 'Enerji Şebekesi', icon: '⚡' },
    { id: 'POLICE', name: 'Güvenlik Gücü', icon: '🛡️' },
    { id: 'HEALTH', name: 'Sağlık Merkezi', icon: '🏥' },
    { id: 'INDUSTRY', name: 'Sanayi Ocağı', icon: '🏭' },
    { id: 'MEDIA', name: 'Haber Merkezi', icon: '📡' },
    { id: 'CITIZEN_ALPHA', name: 'Vatandaşlar', icon: '👥', isCitizensNode: true }
];

const CircularCityMap = ({ activeAgents, fateActive, onCitizensClick }) => {
    const radius = 220; // Radius of the circle
    const center = 300; // Center coordinate (X and Y)

    return (
        <div className="relative w-[600px] h-[600px] flex items-center justify-center">

            {/* Dynamic Aura Rings */}
            <div className="absolute w-[460px] h-[460px] border border-white/5 rounded-full pointer-events-none"></div>
            <div className="absolute w-[440px] h-[440px] border border-monad-cyan/20 rounded-full animate-[spin_60s_linear_infinite] shadow-[inset_0_0_20px_rgba(0,229,255,0.05)] pointer-events-none"></div>
            <div className="absolute w-[300px] h-[300px] border border-monad-magenta/20 rounded-full animate-[spin_40s_linear_infinite_reverse] border-dashed pointer-events-none"></div>

            {/* SVG Lasers */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 filter drop-shadow-[0_0_5px_rgba(255,255,255,0.4)]">
                {agentsList.map((agent, i) => {
                    const angle = (i * (360 / agentsList.length)) * (Math.PI / 180);
                    const x2 = center + radius * Math.cos(angle);
                    const y2 = center + radius * Math.sin(angle);

                    const isActive = activeAgents.includes(agent.id) || activeAgents.includes(agent.name);
                    const dashClass = isActive ? "beam-active" : "";

                    // Assign color based on agent
                    let color = "#00e5ff"; // default cyan
                    if (agent.id === "ENERGY" || agent.id === "INDUSTRY") color = "#ffdc00";
                    if (agent.id === "POLICE") color = "#1e90ff";
                    if (agent.id === "HEALTH" || agent.isCitizensNode) color = "#00ff88";
                    if (agent.id === "MEDIA") color = "#9d00ff";

                    return (
                        <line
                            key={`line-${agent.id}`}
                            x1={center} y1={center}
                            x2={x2} y2={y2}
                            stroke={isActive ? color : "rgba(255, 255, 255, 0.05)"}
                            strokeWidth={isActive ? "2" : "1"}
                            className={`transition-all duration-300 ${dashClass}`}
                            style={{ '--beam-color': color }}
                        />
                    );
                })}
            </svg>

            {/* Central Node: Aura Shield / GPT Eye */}
            <div className={`absolute z-30 w-32 h-32 rounded-full flex flex-col items-center justify-center bg-[#050510] border-2 transition-all duration-500
        ${fateActive ? 'border-monad-magenta shadow-[0_0_60px_rgba(255,0,170,0.5)] scale-110' : 'border-monad-cyan shadow-[0_0_40px_rgba(0,229,255,0.3)] hover:scale-105'}`}>

                {/* Glow behind icon */}
                <div className={`absolute inset-0 rounded-full blur-md opacity-50 ${fateActive ? 'bg-monad-magenta' : 'bg-monad-cyan'}`}></div>

                <span className="text-4xl relative z-10 pb-2">{fateActive ? '👁️' : '🛡️'}</span>
                <span className={`text-[9px] font-heading font-bold tracking-[0.3em] uppercase absolute bottom-6 z-10 ${fateActive ? 'text-monad-magenta' : 'text-monad-cyan'}`}>
                    {fateActive ? 'ENTROPİ' : 'MİMAR'}
                </span>
            </div>

            {/* Outer Nodes */}
            {agentsList.map((agent, i) => {
                const angle = (i * (360 / agentsList.length)) * (Math.PI / 180);
                const x = center + radius * Math.cos(angle);
                const y = center + radius * Math.sin(angle);

                const isActive = activeAgents.includes(agent.id) || activeAgents.includes(agent.name);
                const Component = agent.isCitizensNode ? 'button' : 'div';
                const extraProps = agent.isCitizensNode ? { onClick: onCitizensClick, title: "Halkı Görüntüle" } : {};

                return (
                    <Component
                        key={agent.id}
                        {...extraProps}
                        className={`city-node agent-bg-${agent.id.split('_')[0]} ${isActive ? 'active-pulse' : ''} ${agent.isCitizensNode ? 'cursor-pointer hover:scale-110 hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] active:scale-95 z-40' : ''}`}
                        style={{
                            left: `${x - 28}px`,
                            top: `${y - 28}px`
                        }}
                    >
                        {agent.isCitizensNode && <div className="absolute inset-0 rounded-full bg-monad-green opacity-20 animate-ping"></div>}
                        <span className="text-xl z-20 relative opacity-90">{agent.icon}</span>
                        <div className={`absolute -bottom-8 text-[9px] font-heading tracking-[0.2em] whitespace-nowrap bg-black/80 px-3 py-1.5 rounded-full border text-white shadow-lg transition-all
              ${isActive || agent.isCitizensNode ? 'border-monad-green text-monad-green font-bold' : 'border-white/10 text-gray-400'}`}>
                            {agent.name.toUpperCase()}
                        </div>
                    </Component>
                );
            })}

        </div>
    );
};

export default CircularCityMap;
