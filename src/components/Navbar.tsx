'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '@/context/LanguageContext';
import { useState, useEffect } from 'react';
import { motion, useScroll, useMotionValueEvent, AnimatePresence, useSpring } from 'framer-motion';
import { Download, Menu as MenuIcon, X, FileText, Home, ShoppingBag, Phone, Leaf, ArrowRight } from 'lucide-react';

export default function Navbar() {
    const { t } = useLanguage();
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
    const [touchStartX, setTouchStartX] = useState<number | null>(null);
    const [hidden, setHidden] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const { scrollY, scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

    useMotionValueEvent(scrollY, 'change', (latest) => {
        const previous = scrollY.getPrevious() ?? 0;
        setScrolled(latest > 24);
        setHidden(latest > previous && latest > 220);
    });

    useEffect(() => {
        document.body.style.overflow = isMobileNavOpen || isMenuOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isMobileNavOpen, isMenuOpen]);

    const handleTouchStart = (e: React.TouchEvent) => setTouchStartX(e.targetTouches[0].clientX);
    const handleTouchMove = (e: React.TouchEvent) => {
        if (!touchStartX) return;
        if (e.targetTouches[0].clientX - touchStartX > 75) {
            setIsMobileNavOpen(false);
            setTouchStartX(null);
        }
    };

    const navLinks = [
        { href: '/', label: t('nav.home'), icon: <Home size={18} /> },
        { href: '/shop', label: t('nav.shop'), icon: <ShoppingBag size={18} /> },
        { href: '/#about', label: t('nav.about'), icon: <Leaf size={18} /> },
        { href: '/#contact', label: t('nav.contact'), icon: <Phone size={18} /> },
    ];
    const isActive = (href: string) => (href === '/' ? pathname === '/' : href === '/shop' ? pathname?.startsWith('/shop') : false);

    return (
        <>
            <motion.nav
                className={`navbar ${scrolled ? 'scrolled' : ''}`}
                variants={{ visible: { y: 0 }, hidden: { y: '-100%' } }}
                animate={hidden && !isMobileNavOpen ? 'hidden' : 'visible'}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
                <AnimatePresence initial={false}>
                    {!scrolled && (
                        <motion.div
                            className="announce"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="announce-track">
                                {[0, 1, 2, 3].map(i => (
                                    <span key={i}>
                                        {t('nav.marquee')}
                                        <span className="star">✦</span>
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="container nav-inner">
                    <Link href="/" className="brand" onClick={() => setIsMobileNavOpen(false)} aria-label="Godavari Pickles home">
                        <div className="brand-logo">
                            <Image src="/icon.svg" alt="Godavari Pickles" width={46} height={46} unoptimized priority />
                        </div>
                        <div>
                            <div className="brand-name">Godavari</div>
                            <div className="brand-sub">Pickles</div>
                        </div>
                    </Link>

                    <div className="desktop-nav">
                        {navLinks.map(link => (
                            <Link key={link.href} href={link.href} className={`nav-link ${isActive(link.href) ? 'active' : ''}`}>
                                {link.label}
                            </Link>
                        ))}
                        <button onClick={() => setIsMenuOpen(true)} className="nav-link">
                            {t('nav.menu')}
                        </button>
                        <span className="nav-divider" />
                        <LanguageSelector />
                        <Link href="/shop" className="btn btn-primary btn-sm" style={{ marginLeft: '0.5rem' }}>
                            {t('hero.orderNow')} <ArrowRight size={16} />
                        </Link>
                    </div>

                    <button className="mobile-toggle-btn" onClick={() => setIsMobileNavOpen(true)} aria-label="Open navigation">
                        <MenuIcon size={22} />
                    </button>
                </div>

                {/* Reading progress */}
                <motion.div
                    style={{ scaleX: progress, transformOrigin: '0% 50%', height: 2, background: 'linear-gradient(90deg, var(--gold), var(--terracotta))', opacity: scrolled ? 1 : 0 }}
                />
            </motion.nav>

            {/* Mobile Drawer */}
            <div className={`mobile-nav-backdrop ${isMobileNavOpen ? 'open' : ''}`} onClick={() => setIsMobileNavOpen(false)} />
            <div className={`mobile-nav-drawer ${isMobileNavOpen ? 'open' : ''}`} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove}>
                <div className="mobile-drawer-header">
                    <div className="brand">
                        <div className="brand-logo" style={{ width: 40, height: 40 }}>
                            <Image src="/icon.svg" alt="Godavari Pickles" width={40} height={40} unoptimized />
                        </div>
                        <div>
                            <div className="brand-name" style={{ fontSize: '1.15rem' }}>Godavari</div>
                            <div className="brand-sub">Pickles</div>
                        </div>
                    </div>
                    <button onClick={() => setIsMobileNavOpen(false)} className="mobile-toggle-btn" aria-label="Close navigation">
                        <X size={20} />
                    </button>
                </div>

                <div className="mobile-drawer-content">
                    <div style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)', marginBottom: '0.5rem' }}>
                        <LanguageSelector />
                    </div>
                    {navLinks.map(link => (
                        <Link key={link.href} href={link.href} className={`mobile-nav-link ${isActive(link.href) ? 'active' : ''}`} onClick={() => setIsMobileNavOpen(false)}>
                            {link.icon}
                            {link.label}
                        </Link>
                    ))}
                    <button onClick={() => { setIsMobileNavOpen(false); setIsMenuOpen(true); }} className="mobile-nav-link">
                        <FileText size={18} />
                        {t('nav.menu')}
                    </button>

                    <div style={{ marginTop: 'auto', paddingTop: '1.5rem' }}>
                        <Link href="/shop" className="btn btn-primary" style={{ width: '100%' }} onClick={() => setIsMobileNavOpen(false)}>
                            {t('hero.orderNow')} <ArrowRight size={18} />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Menu Modal */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(42,10,14,0.6)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem', backdropFilter: 'blur(10px)', perspective: 1200 }}
                        onClick={() => setIsMenuOpen(false)}
                    >
                        <motion.div
                            initial={{ rotateX: 18, opacity: 0, y: 40, scale: 0.94 }}
                            animate={{ rotateX: 0, opacity: 1, y: 0, scale: 1 }}
                            exit={{ rotateX: 12, opacity: 0, y: 30, scale: 0.96 }}
                            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                            style={{ background: 'var(--cream-50)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', maxHeight: '90vh', width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-lg)' }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div style={{ padding: '1.2rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3 style={{ margin: 0, color: 'var(--maroon-800)' }}>{t('nav.menu')}</h3>
                                    <p style={{ margin: 0, fontSize: '0.8rem' }}>Godavari Pickles</p>
                                </div>
                                <button onClick={() => setIsMenuOpen(false)} className="mobile-toggle-btn" style={{ display: 'flex' }} aria-label="Close menu">
                                    <X size={18} />
                                </button>
                            </div>

                            <div style={{ flex: 1, overflow: 'auto', display: 'flex', justifyContent: 'center', background: 'var(--cream-200)', padding: '1.25rem' }}>
                                <div style={{ width: '100%', position: 'relative', minHeight: 300 }}>
                                    <Image src="/images/menu-card.jpg" alt="Godavari Pickles Menu" fill style={{ objectFit: 'contain', borderRadius: '0.75rem' }} sizes="(max-width: 768px) 100vw, 560px" />
                                </div>
                            </div>

                            <div style={{ padding: '1.1rem 1.25rem', borderTop: '1px solid var(--border)' }}>
                                <a href="/images/menu-card.jpg" download="Godavari-Pickles-Menu.jpg" className="btn btn-primary" style={{ width: '100%' }}>
                                    <Download size={18} /> {t('nav.downloadMenu')}
                                </a>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mobile Bottom Nav */}
            <div className="mobile-bottom-nav">
                <Link href="/" className={`bottom-nav-item ${pathname === '/' ? 'active' : ''}`}>
                    <Home size={20} />
                    <span>{t('nav.home')}</span>
                </Link>
                <Link href="/shop" className={`bottom-nav-item ${pathname?.startsWith('/shop') ? 'active' : ''}`}>
                    <ShoppingBag size={20} />
                    <span>{t('nav.shop')}</span>
                </Link>
                <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                    <button
                        onClick={() => {
                            if (typeof window !== 'undefined' && navigator.vibrate) navigator.vibrate(50);
                            setIsMenuOpen(true);
                        }}
                        className="bottom-nav-item"
                        aria-label={t('nav.menu')}
                    >
                        <span className="bottom-nav-fab"><FileText size={20} /></span>
                        <span style={{ color: 'var(--maroon-700)' }}>{t('nav.menu')}</span>
                    </button>
                </div>
                <Link href="/#about" className="bottom-nav-item">
                    <Leaf size={20} />
                    <span>{t('nav.about')}</span>
                </Link>
                <Link href="/#contact" className="bottom-nav-item">
                    <Phone size={20} />
                    <span>{t('nav.contact')}</span>
                </Link>
            </div>
        </>
    );
}
