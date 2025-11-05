import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                // Definisikan warna kustom Anda
                'esirad': {
                    'DEFAULT': '#F6C000', // Kuning utama
                    'dark': '#E5B200',    // Versi hover
                    'light': '#FFFBEB',   // Latar belakang/highlight
                    'text': '#111827'
                },
            },
            animation: { // Tambahkan animasi float
                'float': 'float 20s ease-in-out infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
                    '50%': { transform: 'translateY(-10px) rotate(1deg)' },
                }
            }
        },
    },

    plugins: [forms],
};
