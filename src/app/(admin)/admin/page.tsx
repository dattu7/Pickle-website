'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import { PackagePlus, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdminPage() {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: ''
    });
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        setSubmitting(true);

        try {
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    price: parseFloat(formData.price),
                    stock: parseInt(formData.stock)
                })
            });

            if (res.ok) {
                setMessage('Product added successfully!');
                setFormData({ name: '', description: '', price: '', stock: '' });
            } else {
                setMessage('Failed to add product');
            }
        } catch (err) {
            setMessage('Error adding product');
        } finally {
            setSubmitting(false);
        }
    };

    const success = message.includes('success');

    return (
        <main>
            <Navbar />
            <div className="container" style={{ padding: '2.5rem 1.5rem 5rem', maxWidth: 820 }}>
                <span className="eyebrow">Godavari Pickles</span>
                <h1 style={{ fontSize: 'clamp(2rem, 4.5vw, 3rem)' }}>Admin Dashboard</h1>
                <p style={{ marginBottom: '2rem' }}>Add a new pickle to the catalogue. It will appear in the shop immediately.</p>

                <div className="grid grid-cols-1 gap-8">
                    <div className="card h-fit" style={{ padding: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.5rem' }}>
                            <span className="feature-icon" style={{ margin: 0, width: 48, height: 48 }}><PackagePlus size={22} /></span>
                            <h2 style={{ margin: 0, fontSize: '1.6rem' }}>Add New Pickle</h2>
                        </div>

                        {message && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem', fontWeight: 600, fontSize: '0.92rem', background: success ? 'rgba(47,122,59,0.08)' : 'rgba(179,38,30,0.08)', color: success ? 'var(--success)' : 'var(--error)', border: `1px solid ${success ? 'rgba(47,122,59,0.25)' : 'rgba(179,38,30,0.25)'}` }}>
                                {success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />} {message}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <div>
                                <label htmlFor="name">Name</label>
                                <input
                                    id="name"
                                    className="input"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="description">Description</label>
                                <textarea
                                    id="description"
                                    className="input"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="price">Price (₹)</label>
                                    <input
                                        id="price"
                                        type="number"
                                        className="input"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label htmlFor="stock">Stock</label>
                                    <input
                                        id="stock"
                                        type="number"
                                        className="input"
                                        value={formData.stock}
                                        onChange={e => setFormData({ ...formData, stock: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: '0.5rem', opacity: submitting ? 0.7 : 1 }}>
                                {submitting ? 'Adding…' : 'Add Product'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </main>
    );
}
