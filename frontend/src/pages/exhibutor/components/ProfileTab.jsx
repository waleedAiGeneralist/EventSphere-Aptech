import React, { useEffect, useState } from 'react';
import { apiClient } from '../api';

export default function ProfileTab({ user, profile, onProfileSaved, notify }) {
    const [form, setForm] = useState({
        companyName: '',
        industry: 'Technology & Digital Products',
        tagline: '',
        description: '',
        logoUrl: '',
        website: '',
        contactPerson: '',
        contactEmail: '',
        contactPhone: '',
        address: '',
        socialLinks: { linkedin: '', twitter: '', instagram: '' },
        productsServices: [],
        documents: []
    });
    const [saving, setSaving] = useState(false);

    const [newProduct, setNewProduct] = useState({ name: '', category: 'Software', description: '' });
    const [newDoc, setNewDoc] = useState({ name: '', docType: 'Business License', fileUrl: '' });

    useEffect(() => {
        if (profile) {
            setForm({
                companyName: profile.companyName || '',
                industry: profile.industry || 'Technology & Digital Products',
                tagline: profile.tagline || '',
                description: profile.description || '',
                logoUrl: profile.logoUrl || '',
                website: profile.website || '',
                contactPerson: profile.contactPerson || user?.name || '',
                contactEmail: profile.contactEmail || user?.email || '',
                contactPhone: profile.contactPhone || '',
                address: profile.address || '',
                socialLinks: {
                    linkedin: profile.socialLinks?.linkedin || '',
                    twitter: profile.socialLinks?.twitter || '',
                    instagram: profile.socialLinks?.instagram || ''
                },
                productsServices: profile.productsServices || [],
                documents: profile.documents || []
            });
        } else if (user) {
            setForm(prev => ({
                ...prev,
                contactPerson: prev.contactPerson || user.name || '',
                contactEmail: prev.contactEmail || user.email || ''
            }));
        }
    }, [profile, user]);

    const handleLogoFile = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            notify('error', 'Logo file must be under 2 MB');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            setForm(prev => ({ ...prev, logoUrl: reader.result }));
        };
        reader.readAsDataURL(file);
    };

    const handleDocFile = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 3 * 1024 * 1024) {
            notify('error', 'Document file must be under 3 MB');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            setNewDoc(prev => ({
                ...prev,
                name: prev.name || file.name,
                fileUrl: reader.result
            }));
        };
        reader.readAsDataURL(file);
    };

    const addProduct = () => {
        if (!newProduct.name.trim()) return;
        setForm(prev => ({
            ...prev,
            productsServices: [...prev.productsServices, { ...newProduct, name: newProduct.name.trim() }]
        }));
        setNewProduct({ name: '', category: 'Software', description: '' });
    };

    const removeProduct = (index) => {
        setForm(prev => ({
            ...prev,
            productsServices: prev.productsServices.filter((_, i) => i !== index)
        }));
    };

    const addDocument = () => {
        if (!newDoc.name.trim() || !newDoc.fileUrl.trim()) {
            notify('error', 'Please enter document name and provide a file or URL');
            return;
        }
        setForm(prev => ({
            ...prev,
            documents: [...prev.documents, { ...newDoc, uploadedAt: new Date().toISOString() }]
        }));
        setNewDoc({ name: '', docType: 'Business License', fileUrl: '' });
    };

    const removeDocument = (index) => {
        setForm(prev => ({
            ...prev,
            documents: prev.documents.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await apiClient.put('/exhibutor/profile', form);
            onProfileSaved(res.data.data);
            notify('success', 'Company profile updated successfully!');
        } catch (err) {
            notify('error', err.response?.data?.message || 'Failed to save profile');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="ep-stack">
            <div className="ep-card">
                <div className="ep-card-title">
                    <span>Company Identity & Logo</span>
                    <button type="submit" className="ep-btn ep-btn-primary" disabled={saving}>
                        {saving ? 'Saving...' : 'Save Company Profile'}
                    </button>
                </div>

                <div className="ep-row" style={{ marginBottom: 16 }}>
                    <div
                        style={{
                            width: 76,
                            height: 76,
                            borderRadius: 12,
                            border: '1px solid #cbd5e1',
                            background: '#f8fafc',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            fontWeight: 700,
                            fontSize: 22,
                            color: '#4338ca'
                        }}
                    >
                        {form.logoUrl ? (
                            <img src={form.logoUrl} alt="Company logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            (form.companyName || 'EX').slice(0, 2).toUpperCase()
                        )}
                    </div>
                    <div className="ep-stack" style={{ gap: 6, flex: 1 }}>
                        <div className="ep-field">
                            <label>Logo URL or Upload Image</label>
                            <div className="ep-row">
                                <input
                                    className="ep-input"
                                    style={{ flex: 1, minWidth: 220 }}
                                    placeholder="https://example.com/logo.png"
                                    value={form.logoUrl}
                                    onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                                />
                                <input type="file" accept="image/*" onChange={handleLogoFile} style={{ fontSize: 13 }} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="ep-form-grid">
                    <div className="ep-field">
                        <label>Company Name *</label>
                        <input
                            className="ep-input"
                            required
                            value={form.companyName}
                            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                            placeholder="e.g. Sygnea Digital Solutions"
                        />
                    </div>
                    <div className="ep-field">
                        <label>Industry / Sector</label>
                        <select
                            className="ep-select"
                            value={form.industry}
                            onChange={(e) => setForm({ ...form, industry: e.target.value })}
                        >
                            <option value="Technology & Digital Products">Technology & Digital Products</option>
                            <option value="AI & Cloud Software">AI & Cloud Software</option>
                            <option value="Fintech & Cybersecurity">Fintech & Cybersecurity</option>
                            <option value="CleanTech & IoT">CleanTech & IoT</option>
                            <option value="E-Commerce & Retail">E-Commerce & Retail</option>
                            <option value="Healthcare & BioTech">Healthcare & BioTech</option>
                            <option value="Manufacturing & Logistics">Manufacturing & Logistics</option>
                            <option value="Education & EdTech">Education & EdTech</option>
                        </select>
                    </div>
                    <div className="ep-field">
                        <label>Tagline</label>
                        <input
                            className="ep-input"
                            value={form.tagline}
                            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                            placeholder="Short headline for attendees & neighbors"
                        />
                    </div>
                    <div className="ep-field">
                        <label>Website</label>
                        <input
                            className="ep-input"
                            value={form.website}
                            onChange={(e) => setForm({ ...form, website: e.target.value })}
                            placeholder="https://yourcompany.com"
                        />
                    </div>
                </div>

                <div className="ep-field" style={{ marginTop: 14 }}>
                    <label>Company Description</label>
                    <textarea
                        className="ep-textarea"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder="Describe your company, mission, and what you showcase at expos..."
                    />
                </div>
            </div>

            <div className="ep-card">
                <div className="ep-card-title">Contact Information & Social Links</div>
                <div className="ep-form-grid">
                    <div className="ep-field">
                        <label>Primary Contact Person</label>
                        <input
                            className="ep-input"
                            value={form.contactPerson}
                            onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                        />
                    </div>
                    <div className="ep-field">
                        <label>Contact Email</label>
                        <input
                            type="email"
                            className="ep-input"
                            value={form.contactEmail}
                            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                        />
                    </div>
                    <div className="ep-field">
                        <label>Contact Phone</label>
                        <input
                            className="ep-input"
                            value={form.contactPhone}
                            onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                            placeholder="+92-300-0000000"
                        />
                    </div>
                    <div className="ep-field">
                        <label>Office Address</label>
                        <input
                            className="ep-input"
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                        />
                    </div>
                    <div className="ep-field">
                        <label>LinkedIn</label>
                        <input
                            className="ep-input"
                            value={form.socialLinks.linkedin}
                            onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })}
                        />
                    </div>
                    <div className="ep-field">
                        <label>Twitter / X</label>
                        <input
                            className="ep-input"
                            value={form.socialLinks.twitter}
                            onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, twitter: e.target.value } })}
                        />
                    </div>
                </div>
            </div>

            <div className="ep-grid-2">
                <div className="ep-card">
                    <div className="ep-card-title">Products & Services Catalog</div>
                    <div className="ep-stack" style={{ gap: 10 }}>
                        <div className="ep-form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                            <input
                                className="ep-input"
                                placeholder="Product or service name"
                                value={newProduct.name}
                                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                            />
                            <input
                                className="ep-input"
                                placeholder="Category (e.g. SaaS, Hardware)"
                                value={newProduct.category}
                                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                            />
                        </div>
                        <div className="ep-row">
                            <input
                                className="ep-input"
                                style={{ flex: 1 }}
                                placeholder="Short description"
                                value={newProduct.description}
                                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                            />
                            <button type="button" className="ep-btn ep-btn-outline" onClick={addProduct}>
                                + Add Item
                            </button>
                        </div>

                        {form.productsServices.length === 0 ? (
                            <p className="ep-muted">No products or services added yet.</p>
                        ) : (
                            form.productsServices.map((prod, idx) => (
                                <div key={idx} className="ep-list-item ep-between">
                                    <div>
                                        <strong>{prod.name}</strong> <span className="ep-chip">{prod.category || 'General'}</span>
                                        {prod.description && <div className="ep-muted">{prod.description}</div>}
                                    </div>
                                    <button type="button" className="ep-btn ep-btn-danger ep-btn-sm" onClick={() => removeProduct(idx)}>
                                        Remove
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="ep-card">
                    <div className="ep-card-title">Required Registration Documents</div>
                    <div className="ep-stack" style={{ gap: 10 }}>
                        <div className="ep-form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                            <input
                                className="ep-input"
                                placeholder="Document title (e.g. NTN Certificate)"
                                value={newDoc.name}
                                onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
                            />
                            <select
                                className="ep-select"
                                value={newDoc.docType}
                                onChange={(e) => setNewDoc({ ...newDoc, docType: e.target.value })}
                            >
                                <option value="Business License">Business License</option>
                                <option value="Tax Certificate">Tax Certificate</option>
                                <option value="Product Brochure">Product Brochure</option>
                                <option value="Authorized ID">Authorized ID</option>
                            </select>
                        </div>
                        <div className="ep-row">
                            <input
                                className="ep-input"
                                style={{ flex: 1 }}
                                placeholder="Document URL or upload file"
                                value={newDoc.fileUrl.startsWith('data:') ? 'Uploaded file ready' : newDoc.fileUrl}
                                onChange={(e) => setNewDoc({ ...newDoc, fileUrl: e.target.value })}
                            />
                            <input type="file" onChange={handleDocFile} style={{ fontSize: 12, maxWidth: 185 }} />
                            <button type="button" className="ep-btn ep-btn-outline" onClick={addDocument}>
                                + Attach
                            </button>
                        </div>

                        {form.documents.length === 0 ? (
                            <p className="ep-muted">No documents attached yet.</p>
                        ) : (
                            form.documents.map((doc, idx) => (
                                <div key={idx} className="ep-list-item ep-between">
                                    <div>
                                        <strong>{doc.name}</strong> <span className="ep-chip">{doc.docType}</span>
                                        <div className="ep-muted">
                                            {doc.fileUrl?.startsWith('data:') ? 'Uploaded file attached' : doc.fileUrl}
                                        </div>
                                    </div>
                                    <button type="button" className="ep-btn ep-btn-danger ep-btn-sm" onClick={() => removeDocument(idx)}>
                                        Remove
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <div>
                <button type="submit" className="ep-btn ep-btn-primary" disabled={saving}>
                    {saving ? 'Saving Profile...' : 'Save All Profile Changes'}
                </button>
            </div>
        </form>
    );
}
