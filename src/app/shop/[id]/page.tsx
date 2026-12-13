'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, MessageCircle, Star, ShieldCheck, Heart, Truck, Share2 } from 'lucide-react';
// import { useCart } from '@/context/CartContext';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useCanHover } from '@/components/motion/Motion3D';

function ProductMedia({ src, alt, badgeClass, badgeLabel }: { src?: string; alt: string; badgeClass: string; badgeLabel: string }) {
    const reduce = useReducedMotion();
    const canHover = useCanHover();
    const ref = useRef<HTMLDivElement>(null);
    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const { scrollY } = useScroll();
    const scrollRot = useTransform(scrollY, [0, 600], [0, 14]);
    const rx = useSpring(useTransform([my, scrollRot], ([m, s]: number[]) => m * -14 + s), { stiffness: 150, damping: 20 });
    const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 150, damping: 20 });
    const imgX = useTransform(mx, [-0.5, 0.5], [14, -14]);
    const imgY = useTransform(my, [-0.5, 0.5], [14, -14]);

    const onMove = (e: React.MouseEvent) => {
        if (reduce || !canHover) return;
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
    };

    return (
        <div className="pd-media-wrap" ref={ref} onMouseMove={onMove} onMouseLeave={() => { mx.set(0); my.set(0); }}>
            <motion.div
                className="pd-media"
                initial={reduce ? false : { opacity: 0, rotateY: -30, rotateX: 12, z: -200 }}
                animate={{ opacity: 1, rotateY: 0, rotateX: 0, z: 0 }}
                transition={{ type: 'spring', stiffness: 60, damping: 16 }}
                style={reduce ? undefined : { rotateX: rx, rotateY: ry }}
            >
                {src ? (
                    <motion.div style={reduce ? { position: 'absolute', inset: 0 } : { position: 'absolute', inset: '-4%', x: imgX, y: imgY }}>
                        <Image src={src} alt={alt} fill sizes="(max-width: 900px) 100vw, 55vw" priority />
                    </motion.div>
                ) : (
                    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'var(--cream-200)' }}>{alt}</div>
                )}
                <span className={`badge ${badgeClass}`} style={{ position: 'absolute', top: 16, left: 16, zIndex: 2, transform: 'translateZ(40px)' }}>
                    <span className="dot" />{badgeLabel}
                </span>
            </motion.div>
        </div>
    );
}

export default function ProductPage({ params }: { params: { id: string } }) {
    // const { addToCart } = useCart();
    const { t } = useLanguage();
    const reduce = useReducedMotion();
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch product data from API since this is now a client component
        fetch('/api/products')
            .then(res => res.json())
            .then(data => {
                const found = data.find((p: any) => p.id === params.id);
                setProduct(found);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [params.id]);

    if (loading) {
        return (
            <main>
                <Navbar />
                <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
                    <div className="pd-grid">
                        <div className="skeleton" style={{ aspectRatio: '3 / 2.3', borderRadius: 'var(--radius-xl)' }} />
                        <div>
                            <div className="skeleton" style={{ height: 56, marginBottom: 16 }} />
                            <div className="skeleton" style={{ height: 160, marginBottom: 16 }} />
                            <p style={{ color: 'var(--muted)' }}>{t('product.loading')}</p>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    if (!product) {
        return (
            <main>
                <Navbar />
                <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
                    <Link href="/shop" className="back-link"><ArrowLeft size={18} /> {t('product.back')}</Link>
                    <div className="card" style={{ padding: '2.5rem' }}>
                        <h2 style={{ marginBottom: '0.5rem' }}>{t('product.notFound')}</h2>
                        <p style={{ marginBottom: 0 }}>{t('product.notFoundDesc')}</p>
                    </div>
                </div>
                <Footer />
            </main>
        );
    }

    const rating = 5;
    const reviews = product.category === 'Veg' ? 112 : product.category === 'Non-veg' ? 98 : 74;
    const whatsappText = encodeURIComponent(`Hi! I want to buy ${product.name}. Please share details.`);
    const isPodi = product.category === 'Podi';
    const badgeClass = product.category === 'Non-veg' ? 'badge-nonveg' : isPodi ? 'badge-podi' : 'badge-veg';
    const categoryLabel = product.category === 'Non-veg' ? 'NON-VEG' : isPodi ? 'PODI' : 'VEG';
    const orderOnWhatsApp = () => window.open(`https://wa.me/919553433330?text=${whatsappText}`, '_blank');
    const share = () => {
        const url = window.location.href;
        if (navigator.share) {
            navigator.share({ title: product.name, text: t('special.shareText').replace('{item}', product.name), url }).catch(() => {});
        } else {
            navigator.clipboard.writeText(url);
            alert(t('special.copied'));
        }
    };

    const rise = (delay: number) => reduce ? {} : {
        initial: { opacity: 0, y: 28, rotateX: 30 },
        animate: { opacity: 1, y: 0, rotateX: 0 },
        transition: { type: 'spring' as const, stiffness: 80, damping: 18, delay },
        style: { transformPerspective: 900 },
    };

    return (
        <main className="product-main-container">
            <Navbar />
            <div className="container" style={{ padding: '2rem 1.5rem 5rem' }}>
                <Link href="/shop" className="back-link"><ArrowLeft size={18} /> {t('product.back')}</Link>

                <div className="pd-grid">
                    <div>
                        <ProductMedia src={product.image} alt={product.name} badgeClass={badgeClass} badgeLabel={categoryLabel} />
                        <p style={{ marginTop: '1.25rem', fontSize: '0.95rem', textAlign: 'center' }}>{t('product.prep')}</p>
                    </div>

                    <div className="pd-info">
                        <motion.div className="pd-tags" {...rise(0.05)}>
                            <span className="chip">{product.category}</span>
                            {product.type && <span className="chip">{product.type}</span>}
                        </motion.div>

                        <motion.h1 {...rise(0.1)}>{product.name}</motion.h1>

                        <motion.div {...rise(0.15)} style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: '1.5rem', fontSize: '0.88rem', color: 'var(--ink-muted)', transformPerspective: 900 }}>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} size={16} fill={i < rating ? '#c99a3e' : 'transparent'} color="#c99a3e" />
                            ))}
                            <span style={{ marginLeft: 6 }}>{reviews} {t('product.reviews')}</span>
                            <button onClick={share} className="btn btn-outline btn-sm" style={{ marginLeft: 'auto', padding: '0.5rem 0.9rem' }} aria-label="Share product">
                                <Share2 size={15} />
                            </button>
                        </motion.div>

                        <motion.div className="pd-price-card" {...rise(0.2)}>
                            <p style={{ fontSize: '0.74rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '0.25rem' }}>{t('product.quantities')}</p>
                            <div className="pd-price-row">
                                <span>{isPodi ? '250g' : '500g'} <small style={{ color: 'var(--ink-muted)' }}>{isPodi ? '(1/4 kg)' : '(1/2 kg)'}</small></span>
                                <b>₹{product.price}</b>
                            </div>
                            {!isPodi && (
                                <div className="pd-price-row">
                                    <span>1kg</span>
                                    <b>₹{product.price * 2}</b>
                                </div>
                            )}
                        </motion.div>

                        <motion.p {...rise(0.25)} style={{ fontSize: '1.06rem', marginBottom: '1.5rem', transformPerspective: 900 }}>{product.description}</motion.p>

                        <motion.div className="pd-highlights" {...rise(0.3)}>
                            <div className="pd-highlight"><ShieldCheck size={18} /> {t('product.natural')}</div>
                            <div className="pd-highlight"><Heart size={18} /> {t('product.handmade')}</div>
                            <div className="pd-highlight"><Truck size={18} /> {t('product.delivery')}</div>
                        </motion.div>

                        <motion.div {...rise(0.35)} style={{ borderLeft: '3px solid var(--gold)', padding: '0.25rem 0 0.25rem 1rem', marginBottom: '1.75rem', transformPerspective: 900 }}>
                            <p style={{ margin: 0, color: 'var(--ink)', fontWeight: 700 }}>{t('product.fresh')}</p>
                            <p style={{ margin: '0.3rem 0 0', fontSize: '0.92rem' }}>{t('product.bulk')}</p>
                        </motion.div>

                        <button className="btn btn-primary btn-lg w-full desktop-order-btn" onClick={orderOnWhatsApp}>
                            <MessageCircle size={20} /> {t('product.orderWhatsapp')}
                        </button>
                    </div>
                </div>
            </div>

            <div className="mobile-sticky-order">
                <div>
                    <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--ink-muted)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{t('product.startingFrom')}</p>
                    <p style={{ margin: 0, fontSize: '1.3rem', color: 'var(--maroon-800)', fontWeight: 600, fontFamily: 'var(--font-display)' }}>₹{product.price}</p>
                </div>
                <button className="btn btn-primary btn-pulse" onClick={orderOnWhatsApp}>
                    <MessageCircle size={18} /> {t('product.orderNow')}
                </button>
            </div>

            <Footer />
        </main>
    );
}
