import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RiMenu4Line } from "react-icons/ri";
import { IoIosCloseCircleOutline } from 'react-icons/io';
import { IoCloseOutline } from "react-icons/io5";

const NavbarButton = ({ isOpen, setIsOpen }) => {
    return (
        <motion.button
            onClick={() => setIsOpen(prev => !prev)}
            className={`z-[110] relative cursor-pointer w-11 h-11 flex items-center justify-center rounded-full transition-colors duration-300 ${isOpen ? 'bg-yellow-500 text-white shadow-lg' : 'bg-white text-gray-800 shadow-md border border-gray-100'
                }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
        >
            <AnimatePresence mode="wait">
                <motion.span
                    key={isOpen ? 'x' : 'menu'}
                    initial={{ opacity: 0, rotate: -90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.2 }}
                >
                    {isOpen ? <IoCloseOutline className="w-6 h-6" /> : <RiMenu4Line className="w-6 h-6" />}
                </motion.span>
            </AnimatePresence>
        </motion.button>
    );
}

export default NavbarButton;