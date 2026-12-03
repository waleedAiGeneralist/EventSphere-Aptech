const Expo = require('../models/Expo');
const Booth = require('../models/Booth');

const getExpos = async (req, res) => {
    try {
        const { status, category, search } = req.query;
        const filter = {};
        if (status && status !== 'all') filter.status = status;
        if (category && category !== 'all') filter.category = category;
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } },
                { theme: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const expos = await Expo.find(filter)
            .populate('organizer', 'name email')
            .sort({ startDate: 1 })
            .lean();

        const expoIds = expos.map(e => e._id);
        const booths = await Booth.find({ expo: { $in: expoIds } }).lean();

        const enriched = expos.map(expo => {
            const expoBooths = booths.filter(b => b.expo.toString() === expo._id.toString());
            return {
                ...expo,
                boothStats: {
                    total: expoBooths.length,
                    available: expoBooths.filter(b => b.status === 'available').length,
                    reserved: expoBooths.filter(b => b.status === 'reserved' || b.status === 'occupied').length
                }
            };
        });

        return res.status(200).json({ success: true, count: enriched.length, data: enriched });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch expos', error: error.message });
    }
};

const getExpoById = async (req, res) => {
    try {
        const expo = await Expo.findById(req.params.id).populate('organizer', 'name email');
        if (!expo) {
            return res.status(404).json({ success: false, message: 'Expo not found' });
        }

        const booths = await Booth.find({ expo: expo._id })
            .populate('reservedBy', 'name email role')
            .populate('exhibitorProfile', 'companyName industry tagline description logoUrl website contactPerson contactEmail contactPhone productsServices')
            .sort({ row: 1, col: 1 });

        return res.status(200).json({
            success: true,
            data: {
                expo,
                booths
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch expo details', error: error.message });
    }
};

const createExpo = async (req, res) => {
    try {
        const {
            title, theme, category, startDate, endDate,
            location, venue, description, registrationDeadline,
            status, floorPlan, requiredDocuments, schedule, generateBooths
        } = req.body;

        const rows = floorPlan?.rows || 3;
        const cols = floorPlan?.cols || 4;
        const zones = floorPlan?.zones || ['Zone A (Entrance)', 'Zone B (Center)', 'Zone C (Lounge)'];

        const expo = await Expo.create({
            title,
            theme,
            category,
            startDate,
            endDate,
            location,
            venue,
            description,
            registrationDeadline,
            status: status || 'upcoming',
            floorPlan: {
                hallName: floorPlan?.hallName || 'Main Exhibition Hall',
                rows,
                cols,
                zones
            },
            requiredDocuments: requiredDocuments || ['Company Registration Certificate', 'Product Catalog'],
            schedule: schedule || [],
            organizer: req.user.id
        });

        let createdBooths = [];
        if (generateBooths !== false) {
            const rowLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
            const boothsToInsert = [];
            for (let r = 1; r <= rows; r++) {
                for (let c = 1; c <= cols; c++) {
                    const isCorner = (r === 1 || r === rows) && (c === 1 || c === cols);
                    const isCenter = r === 2 && (c === 2 || c === 3);
                    const type = isCenter ? 'Island' : isCorner ? 'Corner' : r === 1 ? 'Premium' : 'Standard';
                    const price = type === 'Island' ? 1200 : type === 'Premium' ? 950 : type === 'Corner' ? 800 : 550;
                    const size = type === 'Island' ? '6x6m' : type === 'Premium' ? '6x3m' : '3x3m';
                    boothsToInsert.push({
                        expo: expo._id,
                        boothNumber: `${rowLetters[r - 1] || `R${r}`}-0${c}`,
                        zone: zones[r - 1] || `Zone ${rowLetters[r - 1] || r}`,
                        row: r,
                        col: c,
                        size,
                        type,
                        price,
                        amenities: type === 'Island'
                            ? ['3-Phase Power', 'High-Speed WiFi', '2 LED Displays', 'Storage Room']
                            : ['Power Outlet', 'High-Speed WiFi', '1 Display Table', '2 Chairs'],
                        status: 'available'
                    });
                }
            }
            createdBooths = await Booth.insertMany(boothsToInsert);
        }

        return res.status(201).json({
            success: true,
            message: 'Expo created successfully',
            data: { expo, booths: createdBooths }
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to create expo', error: error.message });
    }
};

const updateExpo = async (req, res) => {
    try {
        const updated = await Expo.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after', runValidators: true });
        if (!updated) {
            return res.status(404).json({ success: false, message: 'Expo not found' });
        }
        return res.status(200).json({ success: true, message: 'Expo updated successfully', data: updated });
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Failed to update expo', error: error.message });
    }
};

const deleteExpo = async (req, res) => {
    try {
        const deleted = await Expo.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Expo not found' });
        }
        await Booth.deleteMany({ expo: req.params.id });
        return res.status(200).json({ success: true, message: 'Expo and associated booths deleted' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to delete expo', error: error.message });
    }
};

const createBooth = async (req, res) => {
    try {
        const expo = await Expo.findById(req.params.id);
        if (!expo) {
            return res.status(404).json({ success: false, message: 'Expo not found' });
        }
        const booth = await Booth.create({ ...req.body, expo: expo._id });
        return res.status(201).json({ success: true, message: 'Booth added successfully', data: booth });
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Failed to create booth', error: error.message });
    }
};

module.exports = { getExpos, getExpoById, createExpo, updateExpo, deleteExpo, createBooth };
