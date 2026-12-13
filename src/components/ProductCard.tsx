'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Share2, Star } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { TiltCard } from '@/components/motion/Motion3D';

export type ProductCardItem = {
    id: string;
    name: string;
    image?: string;
    price: number;
    price1kg?: number;
    category: string;
    subtitle?: string;
    telugu?: string;
    rating?: number;
    reviews?: number;
};

export default function ProductCard({ item, index = 0, priority = false }: { item: ProductCardItem; index?: number; priority?: boolean }) {
    const { t } = useLanguage();
    const isPodi = item.category === 'Podi';
    const isNonVeg = item.category === 'Non-veg';
    const badgeClass = isNonVeg ? 'badge-nonveg' : isPodi ? 'badge-podi' : 'badge-veg';
    const badgeLabel = isNonVeg ? t('special.nonVeg') : isPodi ? 'PODI' : t('special.veg');

    const handleShare = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const url = window.location.origin + `/shop/${item.id}`;
        if (typeof navigator !== 'undefined' && navigator.share) {
            navigator.share({ title: item.name, text: t('special.shareText').replace('{item}', item.name), url }).catch(() => {});
        } else {
            navigator.clipboard.writeText(url);
            alert(t('special.copied'));
        }
    };

    return (
        <TiltCard index={index} style={{ height: '100%' }}>
            <Link href={`/shop/${item.id}`} className="p-card">
                <div className="p-media">
                    <span className={`badge ${badgeClass} p-badge`}><span className="dot" />{badgeLabel}</span>
                    {item.image ? (
                        <Image src={item.image} alt={item.name} fill sizes="(max-width: 520px) 50vw, (max-width: 1024px) 33vw, 280px" priority={priority} />
                    ) : (
                        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: '2.5rem' }}>
                            {isNonVeg ? '🍗' : isPodi ? '🌶️' : '🥭'}
                        </div>
                    )}
                    <button className="p-share" onClick={handleShare} aria-label="Share product">
                        <Share2 size={15} />
                    </button>
                </div>
                <div className="p-body">
                    <h3 className="p-title">{item.name}</h3>
                    {item.telugu ? (
                        <p className="p-sub telugu">{item.telugu}</p>
                    ) : item.subtitle ? (
                        <p className="p-sub">{item.subtitle}</p>
                    ) : null}
                    {item.rating ? (
                        <div className="p-rating">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} size={12} fill={i < (item.rating ?? 0) ? '#c99a3e' : 'transparent'} color={i < (item.rating ?? 0) ? '#c99a3e' : 'rgba(156,116,38,0.35)'} />
                            ))}
                            {item.reviews ? <span style={{ marginLeft: 4 }}>({item.reviews})</span> : null}
                        </div>
                    ) : null}
                    <div className="p-prices">
                        <div className="p-price">
                            <small>{isPodi ? '250g' : '500g'}</small>
                            <b>₹{item.price}</b>
                        </div>
                        {!isPodi && (
                            <div className="p-price">
                                <small>1kg</small>
                                <b>₹{item.price1kg || item.price * 2}</b>
                            </div>
                        )}
                    </div>
                </div>
            </Link>
        </TiltCard>
    );
}
