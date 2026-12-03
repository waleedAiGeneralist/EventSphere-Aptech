const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ExhibitorProfile = require('../models/ExhibitorProfile');
const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const ExhibitorApplication = require('../models/ExhibitorApplication');
const Message = require('../models/Message');

const buildBoothGrid = (expoId, rows = 3, cols = 4, zones = []) => {
    const rowLetters = ['A', 'B', 'C', 'D'];
    const booths = [];
    for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
            const isCorner = (r === 1 || r === rows) && (c === 1 || c === cols);
            const isCenter = r === 2 && (c === 2 || c === 3);
            const type = isCenter ? 'Island' : isCorner ? 'Corner' : r === 1 ? 'Premium' : 'Standard';
            const price = type === 'Island' ? 1200 : type === 'Premium' ? 950 : type === 'Corner' ? 800 : 550;
            const size = type === 'Island' ? '6x6m' : type === 'Premium' ? '6x3m' : '3x3m';
            booths.push({
                expo: expoId,
                boothNumber: `${rowLetters[r - 1]}-0${c}`,
                zone: zones[r - 1] || `Zone ${rowLetters[r - 1]}`,
                row: r,
                col: c,
                size,
                type,
                price,
                amenities: type === 'Island'
                    ? ['3-Phase Power', 'Dedicated WiFi', '2 LED Screens', 'Private Lounge']
                    : type === 'Premium'
                    ? ['Dual Power Outlets', 'High-Speed WiFi', 'Display Counter', '4 Chairs']
                    : ['Power Outlet', 'High-Speed WiFi', '1 Display Table', '2 Chairs'],
                status: 'available'
            });
        }
    }
    return booths;
};

const seedDatabase = async () => {
    try {
        const existingExpos = await Expo.countDocuments();
        if (existingExpos > 0) {
            return;
        }

        const defaultHash = await bcrypt.hash('password123', 10);
        const demoExhibitorHash = await bcrypt.hash('Exhibitor@123', 10);

        // 1. Ensure Organizer/Admin
        let organizer = await User.findOne({ role: 'admin' });
        if (!organizer) {
            organizer = await User.create({
                name: 'Shaikh Anzal Iqbal',
                email: 'anzal@gmail.com',
                password: defaultHash,
                role: 'admin'
            });
        }

        // 2. Ensure main Exhibitor (Waleed)
        let waleed = await User.findOne({ email: 'waleed@gmail.com' });
        if (!waleed) {
            waleed = await User.create({
                name: 'Waleed Ahmed',
                email: 'waleed@gmail.com',
                password: defaultHash,
                role: 'exhibutor'
            });
        }

        // 3. Create Neighboring Exhibitors
        const neighborSeeds = [
            {
                name: 'Ayesha Khan',
                email: 'techvision@eventsphere.com',
                companyName: 'TechVision Labs',
                industry: 'AI & Cloud Software',
                tagline: 'Intelligent Automation for Modern Enterprises',
                description: 'TechVision Labs builds enterprise cloud analytics, automated QA pipelines, and edge AI vision systems.',
                website: 'https://techvision-labs.example.com',
                contactPhone: '+92-300-5550101',
                address: 'Shahrah-e-Faisal, Karachi',
                productsServices: [
                    { name: 'VisionCore AI', category: 'Software', description: 'Real-time retail & warehouse analytics platform' },
                    { name: 'CloudPulse Monitor', category: 'SaaS', description: 'Zero-downtime infrastructure observability' }
                ]
            },
            {
                name: 'Bilal Raza',
                email: 'nexusai@eventsphere.com',
                companyName: 'Nexus AI Solutions',
                industry: 'Fintech & Cybersecurity',
                tagline: 'Securing Digital Commerce at Scale',
                description: 'Next-generation fraud detection, biometric KYC verification, and real-time payment security gateways.',
                website: 'https://nexus-ai.example.com',
                contactPhone: '+92-321-5550202',
                address: 'Gulberg III, Lahore',
                productsServices: [
                    { name: 'ShieldPay Guard', category: 'Security', description: 'ML-powered transaction anomaly firewall' },
                    { name: 'VerifyID SDK', category: 'Identity', description: 'Instant liveness and document verification' }
                ]
            },
            {
                name: 'Sana Tariq',
                email: 'ecopulse@eventsphere.com',
                companyName: 'EcoPulse Robotics',
                industry: 'CleanTech & IoT',
                tagline: 'Smart Sensors for Sustainable Industry',
                description: 'Industrial solar telemetry, smart grid micro-controllers, and energy efficiency auditing hardware.',
                website: 'https://ecopulse.example.com',
                contactPhone: '+92-333-5550303',
                address: 'Blue Area, Islamabad',
                productsServices: [
                    { name: 'SolarGrid Node', category: 'Hardware', description: 'IoT inverter telemetry & predictive maintenance' },
                    { name: 'EcoTrack Dashboard', category: 'Analytics', description: 'Carbon footprint & energy KPI tracker' }
                ]
            }
        ];

        const neighborDocs = [];
        for (const seed of neighborSeeds) {
            let user = await User.findOne({ email: seed.email });
            if (!user) {
                user = await User.create({
                    name: seed.name,
                    email: seed.email,
                    password: demoExhibitorHash,
                    role: 'exhibutor'
                });
            }
            let profile = await ExhibitorProfile.findOne({ user: user._id });
            if (!profile) {
                profile = await ExhibitorProfile.create({
                    user: user._id,
                    companyName: seed.companyName,
                    industry: seed.industry,
                    tagline: seed.tagline,
                    description: seed.description,
                    website: seed.website,
                    contactPerson: seed.name,
                    contactEmail: seed.email,
                    contactPhone: seed.contactPhone,
                    address: seed.address,
                    productsServices: seed.productsServices,
                    documents: [
                        { name: `${seed.companyName} Registration.pdf`, docType: 'Business License', fileUrl: 'https://example.com/docs/license.pdf' }
                    ]
                });
            }
            neighborDocs.push({ user, profile });
        }

        // 4. Create Waleed's Exhibitor Profile
        let waleedProfile = await ExhibitorProfile.findOne({ user: waleed._id });
        if (!waleedProfile) {
            waleedProfile = await ExhibitorProfile.create({
                user: waleed._id,
                companyName: 'Sygnea Digital Solutions',
                industry: 'Technology & Digital Products',
                tagline: 'Building High-Impact Web & AI Experiences',
                description: 'Full-stack product engineering, custom e-commerce ecosystems, and AI-driven workflow automation for growing brands.',
                website: 'https://sygnea-digital.example.com',
                contactPerson: waleed.name,
                contactEmail: waleed.email,
                contactPhone: '+92-300-5550199',
                address: 'Clifton Block 5, Karachi',
                productsServices: [
                    { name: 'Fabriqa Commerce Suite', category: 'E-Commerce', description: 'Omnichannel storefront and inventory portal' },
                    { name: 'AI Launchpad Copilot', category: 'AI Services', description: 'Custom workflow automation and agent tooling' }
                ],
                documents: [
                    { name: 'Company_Registration_NTN.pdf', docType: 'Business License', fileUrl: 'https://example.com/docs/sygnea-ntn.pdf' }
                ],
                socialLinks: {
                    linkedin: 'https://linkedin.com/company/sygnea-digital',
                    twitter: 'https://x.com/sygneadigital',
                    instagram: 'https://instagram.com/sygneadigital'
                }
            });
        }

        // 5. Create 3 Expos
        const expo1 = await Expo.create({
            title: 'Tech & Innovation Expo 2026',
            theme: 'AI, Cloud & Next-Gen Digital Infrastructure',
            category: 'Technology',
            startDate: new Date('2026-12-10T09:00:00Z'),
            endDate: new Date('2026-12-12T18:00:00Z'),
            location: 'Karachi, Pakistan',
            venue: 'Karachi Expo Centre - Hall A',
            description: 'Pakistan’s premier technology showcase bringing together software pioneers, AI startups, hardware makers, and enterprise buyers.',
            registrationDeadline: new Date('2026-12-05T23:59:59Z'),
            status: 'upcoming',
            floorPlan: {
                hallName: 'Hall A - Innovation Pavilion',
                rows: 3,
                cols: 4,
                zones: ['Zone A (Main Entrance)', 'Zone B (Central Island)', 'Zone C (Tech Lounge)']
            },
            requiredDocuments: ['Business Registration / NTN', 'Product Brochure', 'Authorized Representative ID'],
            schedule: [
                { title: 'Opening Keynote: Future of Applied AI', speaker: 'Dr. Kamran Siddiqui', topic: 'Enterprise AI', location: 'Main Auditorium', timeSlot: 'Day 1 • 10:00 AM - 11:30 AM' },
                { title: 'Exhibitor Networking & Collaboration Mixer', speaker: 'EventSphere Team', topic: 'B2B Partnerships', location: 'Zone C Lounge', timeSlot: 'Day 1 • 04:00 PM - 06:00 PM' }
            ],
            organizer: organizer._id
        });

        const expo2 = await Expo.create({
            title: 'Global Trade & Digital Commerce Summit 2026',
            theme: 'Cross-Border Retail, Logistics & Fintech',
            category: 'Commerce',
            startDate: new Date('2026-12-18T09:00:00Z'),
            endDate: new Date('2026-12-20T18:00:00Z'),
            location: 'Lahore, Pakistan',
            venue: 'Lahore International Convention Centre - Pavilion B',
            description: 'Connecting e-commerce platforms, payment gateways, logistics providers, and retail brands across South Asia.',
            registrationDeadline: new Date('2026-12-12T23:59:59Z'),
            status: 'upcoming',
            floorPlan: {
                hallName: 'Pavilion B - Commerce Floor',
                rows: 3,
                cols: 4,
                zones: ['Zone A (Retail Front)', 'Zone B (Fintech Hub)', 'Zone C (Logistics Bay)']
            },
            requiredDocuments: ['Company Profile PDF', 'Tax Compliance Certificate'],
            schedule: [
                { title: 'Scaling Direct-to-Consumer Brands', speaker: 'Nadia Farooq', topic: 'E-Commerce Growth', location: 'Stage 1', timeSlot: 'Day 1 • 11:00 AM - 12:30 PM' }
            ],
            organizer: organizer._id
        });

        const expo3 = await Expo.create({
            title: 'Green Energy & Sustainability Fair 2026',
            theme: 'CleanTech, Solar Microgrids & Smart Cities',
            category: 'Sustainability',
            startDate: new Date('2027-01-15T09:00:00Z'),
            endDate: new Date('2027-01-17T17:00:00Z'),
            location: 'Islamabad, Pakistan',
            venue: 'Jinnah Convention Centre - Main Hall',
            description: 'Annual exhibition spotlighting renewable energy, EV infrastructure, IoT telemetry, and sustainable industrial design.',
            registrationDeadline: new Date('2027-01-05T23:59:59Z'),
            status: 'upcoming',
            floorPlan: {
                hallName: 'Main Hall - CleanTech Arena',
                rows: 3,
                cols: 4,
                zones: ['Zone A (Solar & Grid)', 'Zone B (Smart Mobility)', 'Zone C (Green Startups)']
            },
            requiredDocuments: ['Business License', 'Safety & Compliance Sheet'],
            schedule: [
                { title: 'Smart Microgrids for Industrial Parks', speaker: 'Engr. Tariq Mahmood', topic: 'Clean Energy', location: 'Main Hall', timeSlot: 'Day 1 • 10:30 AM - 12:00 PM' }
            ],
            organizer: organizer._id
        });

        // 6. Generate Booths for all 3 Expos
        const expo1Booths = await Booth.insertMany(buildBoothGrid(expo1._id, 3, 4, expo1.floorPlan.zones));
        const expo2Booths = await Booth.insertMany(buildBoothGrid(expo2._id, 3, 4, expo2.floorPlan.zones));
        await Booth.insertMany(buildBoothGrid(expo3._id, 3, 4, expo3.floorPlan.zones));

        // 7. Assign booths in Expo 1: A-01 (TechVision), A-02 (Waleed), A-03 (Nexus AI), B-02 (EcoPulse)
        const findBooth = (list, num) => list.find(b => b.boothNumber === num);

        const boothA01 = findBooth(expo1Booths, 'A-01');
        boothA01.status = 'occupied';
        boothA01.reservedBy = neighborDocs[0].user._id;
        boothA01.exhibitorProfile = neighborDocs[0].profile._id;
        boothA01.showcasedProducts = neighborDocs[0].profile.productsServices;
        boothA01.staffInfo = [{ name: 'Ayesha Khan', role: 'Lead Solutions Architect', email: neighborDocs[0].user.email, phone: '+92-300-5550101', shift: 'Morning & Afternoon' }];
        await boothA01.save();

        const boothA02 = findBooth(expo1Booths, 'A-02');
        boothA02.status = 'reserved';
        boothA02.reservedBy = waleed._id;
        boothA02.exhibitorProfile = waleedProfile._id;
        boothA02.showcasedProducts = waleedProfile.productsServices;
        boothA02.staffInfo = [
            { name: waleed.name, role: 'Founder & Booth Lead', email: waleed.email, phone: '+92-300-5550199', shift: 'Full Day' },
            { name: 'Hamza Ali', role: 'Product Demo Specialist', email: 'hamza@sygnea.example.com', phone: '+92-300-5550188', shift: 'Afternoon' }
        ];
        boothA02.boothNotes = 'Requires early setup access at 8:00 AM for dual demo monitors.';
        await boothA02.save();

        const boothA03 = findBooth(expo1Booths, 'A-03');
        boothA03.status = 'occupied';
        boothA03.reservedBy = neighborDocs[1].user._id;
        boothA03.exhibitorProfile = neighborDocs[1].profile._id;
        boothA03.showcasedProducts = neighborDocs[1].profile.productsServices;
        boothA03.staffInfo = [{ name: 'Bilal Raza', role: 'Head of Security Engineering', email: neighborDocs[1].user.email, phone: '+92-321-5550202', shift: 'Full Day' }];
        await boothA03.save();

        const boothB02 = findBooth(expo1Booths, 'B-02');
        boothB02.status = 'reserved';
        boothB02.reservedBy = neighborDocs[2].user._id;
        boothB02.exhibitorProfile = neighborDocs[2].profile._id;
        boothB02.showcasedProducts = neighborDocs[2].profile.productsServices;
        await boothB02.save();

        // Mark 1 booth in Expo 1 as maintenance for realistic floor plan variety
        const boothC04 = findBooth(expo1Booths, 'C-04');
        boothC04.status = 'maintenance';
        await boothC04.save();

        // Assign 1 booth in Expo 2 to Nexus AI so Expo 2 has an active neighbor too
        const expo2A01 = findBooth(expo2Booths, 'A-01');
        expo2A01.status = 'occupied';
        expo2A01.reservedBy = neighborDocs[1].user._id;
        expo2A01.exhibitorProfile = neighborDocs[1].profile._id;
        expo2A01.showcasedProducts = neighborDocs[1].profile.productsServices;
        await expo2A01.save();

        // 8. Create Exhibitor Applications for Waleed
        // Expo 1: Approved + Booth A-02 assigned
        await ExhibitorApplication.create({
            expo: expo1._id,
            user: waleed._id,
            exhibitorProfile: waleedProfile._id,
            companyName: waleedProfile.companyName,
            industry: waleedProfile.industry,
            contactPerson: waleedProfile.contactPerson,
            contactEmail: waleed.email,
            contactPhone: waleedProfile.contactPhone,
            productsServices: ['Fabriqa Commerce Suite', 'AI Launchpad Copilot'],
            documents: waleedProfile.documents,
            preferredBoothType: 'Premium',
            preferredBooth: boothA02._id,
            assignedBooth: boothA02._id,
            notes: 'Looking forward to showcasing our AI & Commerce suite near the main entrance.',
            status: 'approved',
            adminRemarks: 'Approved! Booth A-02 in Zone A has been confirmed for Sygnea Digital Solutions.'
        });

        // Expo 2: Approved, no booth assigned yet (so Waleed can reserve one from Floor Plan!)
        await ExhibitorApplication.create({
            expo: expo2._id,
            user: waleed._id,
            exhibitorProfile: waleedProfile._id,
            companyName: waleedProfile.companyName,
            industry: waleedProfile.industry,
            contactPerson: waleedProfile.contactPerson,
            contactEmail: waleed.email,
            contactPhone: waleedProfile.contactPhone,
            productsServices: ['Fabriqa Commerce Suite'],
            documents: waleedProfile.documents,
            preferredBoothType: 'Island',
            notes: 'Interested in an Island or Corner booth for live commerce demos.',
            status: 'approved',
            adminRemarks: 'Application approved! Please select and reserve an available booth on the Pavilion B floor plan.'
        });

        // 9. Seed initial communication messages
        await Message.insertMany([
            {
                sender: organizer._id,
                recipient: waleed._id,
                expo: expo1._id,
                booth: boothA02._id,
                channelType: 'organizer_support',
                subject: 'Welcome to Tech & Innovation Expo 2026 — Booth A-02 Confirmed',
                body: 'Hi Waleed, welcome aboard! Your exhibitor application is approved and Booth A-02 in Zone A is reserved. Let us know if you need extra power drops or badge passes for your staff.',
                read: false
            },
            {
                sender: neighborDocs[0].user._id,
                recipient: waleed._id,
                expo: expo1._id,
                booth: boothA01._id,
                channelType: 'exhibitor_collab',
                subject: 'Hello from Booth A-01 (TechVision Labs) — Neighbor Collaboration',
                body: 'Hi Waleed! We are right next to you at Booth A-01. Would love to coordinate a joint AI + E-Commerce live demo slot during the Day 1 networking mixer. Feel free to reply here!',
                read: false
            }
        ]);

        console.log('Seeded EventSphere Exhibitor demo data successfully');
    } catch (error) {
        console.error('Seed error:', error.message);
    }
};

module.exports = seedDatabase;
