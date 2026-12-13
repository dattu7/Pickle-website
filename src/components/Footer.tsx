'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Phone, MessageCircle, MapPin } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
    const { t } = useLanguage();
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    <div>
                        <div className="brand" style={{ marginBottom: '1.25rem' }}>
                            <div className="brand-logo">
                                <Image src="/icon.svg" alt="Godavari Pickles" width={46} height={46} unoptimized />
                            </div>
                            <div>
                                <div className="brand-name">Godavari</div>
                                <div className="brand-sub">Pickles</div>
                            </div>
                        </div>
                        <p style={{ maxWidth: 360, fontSize: '0.95rem' }}>{t('footer.tagline')}</p>
                        <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', margin: 0 }}>
                            <MapPin size={15} style={{ color: 'var(--gold-light)' }} /> {t('footer.crafted')}
                        </p>
                    </div>
                    <div>
                        <h4>{t('footer.explore')}</h4>
                        <ul>
                            <li><Link href="/">{t('nav.home')}</Link></li>
                            <li><Link href="/shop">{t('nav.shop')}</Link></li>
                            <li><Link href="/#about">{t('nav.about')}</Link></li>
                            <li><Link href="/#contact">{t('nav.contact')}</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4>{t('footer.reach')}</h4>
                        <ul>
                            <li><a href="tel:+919553433330" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}><Phone size={14} /> +91 95534 33330</a></li>
                            <li><a href="https://wa.me/919553433330" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}><MessageCircle size={14} /> WhatsApp</a></li>
                            <li><a href="https://www.instagram.com/godavaripickles_?igsh=YmdocnlsZ3V4YzAy" target="_blank" rel="noopener noreferrer">Instagram</a></li>
                            <li><a href="https://www.facebook.com/share/1AnrSFb9w8/" target="_blank" rel="noopener noreferrer">Facebook</a></li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    <span>© {new Date().getFullYear()} Godavari Pickles. {t('footer.rights')}</span>
                    <span>{t('hero.quote')}</span>
                </div>
            </div>
        </footer>
    );
}
