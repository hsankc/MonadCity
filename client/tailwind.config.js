/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                monad: {
                    bg: '#050510',
                    panel: 'rgba(5, 5, 16, 0.7)',
                    cyan: '#00e5ff',
                    magenta: '#ff00aa',
                    red: '#ff2a2a',
                    purple: '#9d00ff',
                    green: '#00ff88',
                    yellow: '#ffdc00',
                    blue: '#1e90ff'
                }
            },
            fontFamily: {
                heading: ['Orbitron', 'sans-serif'],
                body: ['Rajdhani', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            animation: {
                'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            }
        },
    },
    plugins: [],
}
