import React from 'react';
import { Link } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaExternalLinkAlt, FaChevronRight } from 'react-icons/fa';

const sidebarVariants = {
    open: { x: 0, transition: { type: "spring", stiffness: 300, damping: 30 } },
    closed: { x: "100%", transition: { type: "spring", stiffness: 300, damping: 30 } },
};

const itemVariants = {
    open: { x: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } },
    closed: { x: 50, opacity: 0 },
};

const navigationItems = [
    { name: "Home", id: "hero" },
    { name: "Jawal Rapat", id: "agenda" },
    { name: "Dokumentasi", id: "notulensi" },
    { name: "Statistik Data", id: "stats" },
];

const Sidebar = ({ isOpen, closeMenu, auth }) => {
    const scrollTo = (id) => {
        const element = document.getElementById(id);
        if (element) {
            const offset = 80;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            window.scrollTo({ top: offsetPosition, behavior: "smooth" });
            closeMenu();
        }
    };

    const dashboardRoute = auth.user?.role === 'admin' ? 'dashboard.admin' : 'dashboard.notulis';

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Dark Overlay */}
                    <motion.div
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[50]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={closeMenu}
                    />

                    {/* Sidebar Container */}
                    <motion.div
                        className="fixed top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl z-[100] border-l border-yellow-100"
                        variants={sidebarVariants}
                        initial="closed"
                        animate="open"
                        exit="closed"
                    >
                        <div className="flex flex-col justify-between h-full p-8 md:p-12">

                            {/* Top Section */}
                            <div className="flex flex-col gap-10">
                                <motion.div variants={itemVariants}>
                                    <p className="text-yellow-600 font-bold text-xs uppercase tracking-[0.3em] mb-4">Navigasi Platform</p>
                                    <hr className="border-gray-100" />
                                </motion.div>

                                <ul className="flex flex-col gap-6">
                                    {navigationItems.map((item, index) => (
                                        <motion.li
                                            key={index}
                                            variants={itemVariants}
                                            custom={index}
                                            transition={{ delay: index * 0.1 }}
                                        >
                                            <button
                                                onClick={() => scrollTo(item.id)}
                                                className="text-3xl md:text-4xl font-black text-gray-800 hover:text-yellow-500 transition-all flex items-center group"
                                            >
                                                <span>{item.name}</span>
                                                <FaChevronRight className="ml-4 text-sm opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                            </button>
                                        </motion.li>
                                    ))}
                                </ul>
                            </div>

                            {/* Bottom Section (Auth) */}
                            <motion.div variants={itemVariants} className="flex flex-col gap-6">
                                <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">Akses Akun</p>
                                <hr className="border-gray-100" />

                                {auth.user ? (
                                    <Link
                                        href={route(dashboardRoute)}
                                        className="flex items-center justify-between p-5 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white rounded-2xl font-bold shadow-lg shadow-yellow-500/20 hover:scale-[1.02] transition-transform"
                                    >
                                        <div className="flex flex-col">
                                            <span className="text-[10px] opacity-80 uppercase tracking-wider">Selamat Datang,</span>
                                            <span className="text-lg leading-none">{auth.user.name.split(' ')[0]}</span>
                                        </div>
                                        <FaExternalLinkAlt />
                                    </Link>
                                ) : (
                                    <Link
                                        href={route('login')}
                                        className="p-3 bg-yellow-400 text-white text-center rounded-2xl font-bold text-lg hover:bg-yellow-500 transition-colors"
                                    >
                                        Masuk
                                    </Link>
                                )
                                }
                            </motion.div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default Sidebar;