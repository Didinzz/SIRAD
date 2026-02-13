import React, { useEffect, useRef, useState } from 'react';

export default function Reveal({
    children,
    delay = 0,
    duration = 700,
    threshold = 0.1,
    mode = 'fade-up', // Default mode
    className = ""
}) {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef(null);

    // 1. Definisikan gaya awal berdasarkan mode
    const getHiddenState = (mode) => {
        switch (mode) {
            case 'fade-up': return 'opacity-0 translate-y-12';
            case 'fade-down': return 'opacity-0 -translate-y-12';
            case 'fade-left': return 'opacity-0 translate-x-12';  // Dari kanan
            case 'fade-right': return 'opacity-0 -translate-x-12'; // Dari kiri
            case 'zoom-in': return 'opacity-0 scale-95';
            case 'zoom-out': return 'opacity-0 scale-105';
            default: return 'opacity-0 translate-y-12';
        }
    };

    // 2. Gaya akhir (Saat terlihat) selalu sama: Reset ke posisi normal
    const visibleState = 'opacity-100 translate-x-0 translate-y-0 scale-100';

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            {
                threshold: threshold,
                rootMargin: "0px 0px -50px 0px"
            }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => {
            if (ref.current) observer.disconnect();
        };
    }, [threshold]);

    return (
        <div
            ref={ref}
            // Kombinasikan class Tailwind
            className={`transition-all ease-out transform ${className} ${isVisible ? visibleState : getHiddenState(mode)
                }`}
            // Style durasi & delay dinamis
            style={{
                transitionDuration: `${duration}ms`,
                transitionDelay: `${delay}ms`
            }}
        >
            {children}
        </div>
    );
}