'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { Rise } from '@/components/motion/Motion3D';
import { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Search } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

type Filter = 'all' | 'special' | 'Veg' | 'Non-veg' | 'Podi';

export default function ShopPage() {
    const { t } = useLanguage();
    const reduce = useReducedMotion();
    const [products, setProducts] = useState<any[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [filter, setFilter] = useState<Filter>('all');
    const [query, setQuery] = useState('');

    useEffect(() => {
        fetch('/api/products')
            .then(res => res.json())
            .then(data => { setProducts(data); setLoaded(true); })
            .catch(() => setLoaded(true));
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const section = new URLSearchParams(window.location.search).get('section');
        if (section === 'special') setFilter('special');
    }, []);

    const specialItems = [
        { id: '1', name: t('special.items.avakaya'), telugu: 'ఆవకాయ', price: 300, price1kg: 600, rating: 5, reviews: 150, image: '/images/mango.png', category: 'Veg' },
        { id: '12', name: t('special.items.chicken'), telugu: 'కోడి పచ్చడి', price: 400, price1kg: 800, rating: 5, reviews: 98, image: '/images/chicken.png', category: 'Non-veg' },
        { id: '4', name: t('special.items.gongura'), telugu: 'గోంగూర', price: 275, price1kg: 550, rating: 4, reviews: 112, image: '/images/Gongura.png', category: 'Veg' },
        { id: '7', name: t('special.items.ginger'), telugu: 'అల్లం పచ్చడి', price: 250, price1kg: 500, rating: 5, reviews: 80, image: '/images/Ginger.png', category: 'Veg' },
        { id: '16', name: t('special.items.prawns'), telugu: 'రొయ్యల పచ్చడి', price: 500, price1kg: 1000, rating: 5, reviews: 105, image: '/images/prawns.png', category: 'Non-veg' }
    ];

    const q = query.trim().toLowerCase();
    const match = (p: any) => !q || `${p.name} ${p.description ?? ''} ${p.type ?? ''} ${p.telugu ?? ''}`.toLowerCase().includes(q);

    const vegProducts = useMemo(() => products.filter(p => p.category === 'Veg'), [products]);
    const nonVegProducts = useMemo(() => products.filter(p => p.category === 'Non-veg'), [products]);
    const podiProducts = useMemo(() => products.filter(p => p.category === 'Podi'), [products]);

    const sections = [
        { key: 'special' as Filter, title: t('special.title'), subtitle: t('special.subtitle'), items: specialItems },
        { key: 'Veg' as Filter, title: t('shop.veg'), items: vegProducts },
        { key: 'Non-veg' as Filter, title: t('shop.nonVeg'), items: nonVegProducts },
        { key: 'Podi' as Filter, title: t('shop.podis'), items: podiProducts },
    ];

    const tabs: { key: Filter; label: string; count: number }[] = [
        { key: 'all', label: t('catalog.all'), count: products.length },
        { key: 'special', label: t('special.title'), count: specialItems.length },
        { key: 'Veg', label: t('shop.veg'), count: vegProducts.length },
        { key: 'Non-veg', label: t('shop.nonVeg'), count: nonVegProducts.length },
        { key: 'Podi', label: t('shop.podis'), count: podiProducts.length },
    ];

    const visible = sections
        .filter(s => filter === 'all' || s.key === filter)
        .map(s => ({ ...s, items: s.items.filter(match) }))
        .filter(s => s.items.length > 0);

    return (
        <main>
            <Navbar />

            <header className="page-hero">
                <div className="container">
                    <Rise><span className="eyebrow">{t('catalog.eyebrow')}</span></Rise>
                    <Rise delay={0.05}><h1 style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4.4rem)', maxWidth: 820 }}>{t('shop.title')}</h1></Rise>
                    <Rise delay={0.1}><p style={{ fontSize: '1.08rem', maxWidth: 560, margin: 0 }}>{t('catalog.subtitle')}</p></Rise>
                </div>
            </header>

            <div className="container" style={{ paddingBottom: '5rem' }}>
                <div className="shop-toolbar">
                    <div className="tabs no-scrollbar" role="tablist">
                        {tabs.map(tab => (
                            <button key={tab.key} role="tab" aria-selected={filter === tab.key} className={`tab ${filter === tab.key ? 'active' : ''}`} onClick={() => setFilter(tab.key)}>
                                {tab.label}{loaded && <span className="count">{tab.count}</span>}
                            </button>
                        ))}
                    </div>
                    <label className="search" style={{ margin: 0 }}>
                        <Search size={16} />
                        <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t('catalog.search')} aria-label={t('catalog.search')} />
                    </label>
                </div>

                {!loaded ? (
                    <div className="product-grid">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="skeleton" style={{ height: 340 }} />
                        ))}
                    </div>
                ) : visible.length === 0 ? (
                    <div className="card text-center" style={{ padding: '3rem' }}>
                        <p style={{ margin: 0 }}>{t('catalog.empty')}</p>
                    </div>
                ) : (
                    visible.map(section => (
                        <motion.section
                            key={section.key + filter}
                            className="shop-section"
                            id={section.key === 'special' ? 'special' : undefined}
                            initial={reduce ? false : { opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <div className="shop-section-head">
                                <h2>{section.title}</h2>
                                <span>{section.items.length} {t('catalog.items')}</span>
                            </div>
                            <div className="product-grid">
                                {section.items.map((item: any, i: number) => (
                                    <ProductCard
                                        key={item.id}
                                        index={i}
                                        item={{
                                            id: item.id,
                                            name: item.name,
                                            image: item.image,
                                            price: item.price,
                                            price1kg: item.price1kg,
                                            category: item.category,
                                            telugu: item.telugu,
                                            subtitle: item.description,
                                            rating: item.rating,
                                            reviews: item.reviews,
                                        }}
                                    />
                                ))}
                            </div>
                        </motion.section>
                    ))
                )}
            </div>

            <Footer />
        </main>
    );
}
