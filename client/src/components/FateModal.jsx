import React from 'react';

const CARD_THEMES = [
    {
        label: 'KARAR ALFA',
        optionKey: 'option_a',
        choiceKey: 'A',
        accentColor: 'from-cyan-500/10 to-transparent',
        borderIdle: 'border-cyan-500/30',
        borderHover: 'hover:border-cyan-400',
        hoverShadow: 'hover:shadow-[0_8px_40px_rgba(0,229,255,0.25)]',
        labelColor: 'text-monad-cyan',
        glowBar: 'via-monad-cyan',
        btnBg: 'bg-monad-cyan',
        btnText: 'text-black',
        btnGlow: 'hover:shadow-[0_0_25px_rgba(0,229,255,0.6)]',
        btnLabel: "ALFA'YI UYGULA",
    },
    {
        label: 'KARAR BETA',
        optionKey: 'option_b',
        choiceKey: 'B',
        accentColor: 'from-fuchsia-500/10 to-transparent',
        borderIdle: 'border-fuchsia-500/30',
        borderHover: 'hover:border-fuchsia-400',
        hoverShadow: 'hover:shadow-[0_8px_40px_rgba(255,0,170,0.25)]',
        labelColor: 'text-monad-magenta',
        glowBar: 'via-monad-magenta',
        btnBg: 'bg-monad-magenta',
        btnText: 'text-white',
        btnGlow: 'hover:shadow-[0_0_25px_rgba(255,0,170,0.6)]',
        btnLabel: "BETA'YI UYGULA",
    },
    {
        label: 'KARAR GAMA',
        optionKey: 'option_c',
        choiceKey: 'C',
        accentColor: 'from-violet-500/10 to-transparent',
        borderIdle: 'border-violet-500/30',
        borderHover: 'hover:border-violet-400',
        hoverShadow: 'hover:shadow-[0_8px_40px_rgba(139,92,246,0.25)]',
        labelColor: 'text-violet-400',
        glowBar: 'via-violet-400',
        btnBg: 'bg-violet-500',
        btnText: 'text-white',
        btnGlow: 'hover:shadow-[0_0_25px_rgba(139,92,246,0.6)]',
        btnLabel: "GAMA'YI UYGULA",
    },
];

const STAT_LABELS = [
    { key: 'effect_happiness', label: 'Mutluluk' },
    { key: 'effect_security', label: 'Güvenlik' },
    { key: 'effect_health', label: 'Sağlık' },
    { key: 'effect_infrastructure', label: 'Altyapı' },
];

const StatRow = ({ label, value }) => {
    const val = value || 0;
    const color = val > 0 ? 'text-emerald-400' : val < 0 ? 'text-rose-400' : 'text-gray-500';
    const display = val > 0 ? `+${val}` : val === 0 ? '—' : `${val}`;
    return (
        <div className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0">
            <span className="text-[11px] text-gray-500 uppercase tracking-widest font-mono">{label}</span>
            <span className={`text-base font-mono font-bold ${color}`}>{display}</span>
        </div>
    );
};

const OptionCard = ({ theme, option, onDecide }) => {
    if (!option) return null;
    return (
        <button
            onClick={onDecide}
            className={`flex-1 min-w-[260px] max-w-sm bg-[#0a0a1e]/90 border-2 ${theme.borderIdle} ${theme.borderHover} rounded-2xl p-6 flex flex-col items-stretch text-center transition-all duration-300 hover:-translate-y-2 ${theme.hoverShadow} cursor-pointer group relative overflow-hidden`}
        >
            {/* Hover Glow Overlay */}
            <div className={`absolute inset-0 bg-gradient-to-b ${theme.accentColor} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />

            {/* Top accent bar */}
            <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-24 h-0.5 bg-gradient-to-r from-transparent ${theme.glowBar} to-transparent opacity-60`} />

            {/* Label & Cost */}
            <div className="flex flex-col items-center mb-4 relative z-10">
                <div className={`font-heading tracking-[0.35em] text-[11px] ${theme.labelColor} mb-2`}>
                    {theme.label}
                </div>
                <div className="bg-black/50 px-3 py-1 rounded-full border border-white/5 flex items-center gap-2 shadow-inner">
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Maliyet:</span>
                    <span className="text-monad-yellow font-mono font-bold text-xs tracking-wider">
                        {option.power_cost || 0} BLITZ
                    </span>
                </div>
            </div>

            {/* Description */}
            <p className="font-body text-base text-gray-200 mb-5 group-hover:text-white transition-colors relative z-10 leading-relaxed min-h-[64px] text-left">
                {option.text}
            </p>

            {/* Stat Grid */}
            <div className="w-full relative z-10 bg-black/40 rounded-xl p-4 border border-white/5 mb-5 flex-1">
                {STAT_LABELS.map(({ key, label }) => (
                    <StatRow key={key} label={label} value={option[key]} />
                ))}
            </div>

            {/* Execute Button */}
            <div className={`${theme.btnBg} ${theme.btnText} py-4 w-full rounded-full font-heading tracking-[0.2em] text-xs transition-all font-bold relative z-10 shadow-md ${theme.btnGlow}`}>
                {theme.btnLabel}
            </div>
        </button>
    );
};

const FateModal = ({ fate, onDecide }) => {
    if (!fate) return null;

    const d = fate.mayor_dilemma;

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#050510]/88 backdrop-blur-xl p-4 transition-all duration-500">

            {/* Background glow */}
            <div className="absolute w-[900px] h-[400px] bg-monad-magenta/8 rounded-full blur-[140px] pointer-events-none" />
            <div className="absolute w-[600px] h-[300px] bg-violet-600/8 rounded-full blur-[120px] pointer-events-none translate-x-40" />

            <div className="panel max-w-6xl w-full border border-monad-magenta/25 shadow-[0_0_80px_rgba(255,0,170,0.15)] bg-[#050510]/95 flex flex-col items-center p-8 lg:p-12 text-center rounded-3xl relative overflow-hidden">

                {/* Decorative Top Line */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-monad-magenta to-transparent opacity-80" />

                {/* Header */}
                <h2 className="text-[10px] text-monad-magenta mb-3 tracking-[0.5em] uppercase font-heading flex items-center justify-center gap-3 opacity-70">
                    <span className="w-8 h-px bg-monad-magenta/50" />
                    KADER TANRISI EMRİ
                    <span className="w-8 h-px bg-monad-magenta/50" />
                </h2>

                <div className="text-xl lg:text-2xl text-white font-heading tracking-widest my-1.5 drop-shadow-[0_0_12px_rgba(255,255,255,0.7)]">
                    {fate.day_title}
                </div>

                <p className="text-sm font-mono text-monad-cyan/75 mb-6 max-w-2xl px-2 text-center leading-relaxed tracking-wide">
                    <span className="text-monad-magenta font-bold">"</span> {d.question} <span className="text-monad-magenta font-bold">"</span>
                </p>

                {/* 3 Cards */}
                <div className="flex flex-wrap w-full gap-4 justify-center">
                    {CARD_THEMES.map((theme) => (
                        <OptionCard
                            key={theme.choiceKey}
                            theme={theme}
                            option={d[theme.optionKey]}
                            onDecide={() => onDecide(theme.choiceKey)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default FateModal;
