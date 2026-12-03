const User = require('../models/User');
const ExhibitorProfile = require('../models/ExhibitorProfile');
const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const ExhibitorApplication = require('../models/ExhibitorApplication');

const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password -resetPasswordToken -resetPasswordExpire');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        const profile = await ExhibitorProfile.findOne({ user: req.user.id });
        return res.status(200).json({
            success: true,
            data: {
                user,
                profile
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to load profile', error: error.message });
    }
};

const upsertMyProfile = async (req, res) => {
    try {
        const {
            companyName,
            industry,
            tagline,
            description,
            logoUrl,
            website,
            contactPerson,
            contactEmail,
            contactPhone,
            address,
            productsServices,
            documents,
            socialLinks
        } = req.body;

        if (!companyName || !companyName.trim()) {
            return res.status(400).json({ success: false, message: 'Company name is required' });
        }

        const updatePayload = {
            user: req.user.id,
            companyName: companyName.trim(),
            industry: industry || 'Technology',
            tagline: tagline || '',
            description: description || '',
            logoUrl: logoUrl || '',
            website: website || '',
            contactPerson: contactPerson || '',
            contactEmail: contactEmail || '',
            contactPhone: contactPhone || '',
            address: address || '',
            productsServices: Array.isArray(productsServices) ? productsServices : [],
            documents: Array.isArray(documents) ? documents : [],
            socialLinks: socialLinks || {}
        };

        const profile = await ExhibitorProfile.findOneAndUpdate(
            { user: req.user.id },
            updatePayload,
            { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );

        await ExhibitorApplication.updateMany(
            { user: req.user.id },
            { exhibitorProfile: profile._id }
        );
        await Booth.updateMany(
            { reservedBy: req.user.id },
            { exhibitorProfile: profile._id }
        );

        return res.status(200).json({
            success: true,
            message: 'Exhibitor profile saved successfully',
            data: profile
        });
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Failed to save exhibitor profile', error: error.message });
    }
};

const applyForExpo = async (req, res) => {
    try {
        const {
            expoId,
            companyName,
            industry,
            contactPerson,
            contactEmail,
            contactPhone,
            productsServices,
            documents,
            preferredBoothType,
            preferredBooth,
            notes
        } = req.body;

        if (!expoId || !companyName || !contactEmail) {
            return res.status(400).json({ success: false, message: 'Expo, company name, and contact email are required' });
        }

        const expo = await Expo.findById(expoId);
        if (!expo) {
            return res.status(404).json({ success: false, message: 'Expo not found' });
        }

        const existing = await ExhibitorApplication.findOne({ expo: expoId, user: req.user.id });
        if (existing) {
            return res.status(409).json({ success: false, message: 'You have already applied for this expo' });
        }

        let validPreferredBooth = null;
        if (preferredBooth) {
            const booth = await Booth.findOne({ _id: preferredBooth, expo: expoId });
            if (!booth) {
                return res.status(404).json({ success: false, message: 'Selected preferred booth not found in this expo' });
            }
            if (booth.status !== 'available') {
                return res.status(400).json({ success: false, message: 'Selected preferred booth is no longer available' });
            }
            validPreferredBooth = booth._id;
        }

        let profile = await ExhibitorProfile.findOne({ user: req.user.id });
        if (!profile) {
            profile = await ExhibitorProfile.create({
                user: req.user.id,
                companyName,
                industry: industry || 'Technology',
                contactPerson: contactPerson || '',
                contactEmail,
                contactPhone: contactPhone || '',
                productsServices: (Array.isArray(productsServices) ? productsServices : []).map(p =>
                    typeof p === 'string' ? { name: p, category: industry || 'General', description: '' } : p
                ),
                documents: Array.isArray(documents) ? documents : []
            });
        }

        const normalizedProducts = Array.isArray(productsServices)
            ? productsServices.map(p => (typeof p === 'string' ? p : p.name)).filter(Boolean)
            : [];

        const application = await ExhibitorApplication.create({
            expo: expoId,
            user: req.user.id,
            exhibitorProfile: profile._id,
            companyName,
            industry: industry || profile.industry || 'Technology',
            contactPerson: contactPerson || profile.contactPerson || '',
            contactEmail,
            contactPhone: contactPhone || profile.contactPhone || '',
            productsServices: normalizedProducts,
            documents: Array.isArray(documents) ? documents : [],
            preferredBoothType: preferredBoothType || 'Standard',
            preferredBooth: validPreferredBooth,
            notes: notes || '',
            status: 'pending'
        });

        const populated = await ExhibitorApplication.findById(application._id)
            .populate('expo', 'title theme startDate endDate location venue status')
            .populate('preferredBooth', 'boothNumber zone type size price status')
            .populate('assignedBooth', 'boothNumber zone type size price status');

        return res.status(201).json({
            success: true,
            message: 'Expo application submitted successfully',
            data: populated
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to submit application', error: error.message });
    }
};

const getMyApplications = async (req, res) => {
    try {
        const applications = await ExhibitorApplication.find({ user: req.user.id })
            .populate('expo', 'title theme category startDate endDate location venue status floorPlan')
            .populate('preferredBooth', 'boothNumber zone type size price status')
            .populate('assignedBooth', 'boothNumber zone type size price status showcasedProducts staffInfo')
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, count: applications.length, data: applications });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch applications', error: error.message });
    }
};

const withdrawApplication = async (req, res) => {
    try {
        const application = await ExhibitorApplication.findOne({ _id: req.params.id, user: req.user.id });
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }
        if (application.status === 'approved' && application.assignedBooth) {
            return res.status(400).json({ success: false, message: 'Release your assigned booth before withdrawing an approved application' });
        }
        await application.deleteOne();
        return res.status(200).json({ success: true, message: 'Application withdrawn successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to withdraw application', error: error.message });
    }
};

const reserveBooth = async (req, res) => {
    try {
        const { boothId } = req.params;
        const booth = await Booth.findById(boothId);
        if (!booth) {
            return res.status(404).json({ success: false, message: 'Booth not found' });
        }

        if (booth.status !== 'available') {
            return res.status(400).json({ success: false, message: 'This booth is already reserved or unavailable' });
        }

        const application = await ExhibitorApplication.findOne({ expo: booth.expo, user: req.user.id });
        if (!application) {
            return res.status(400).json({
                success: false,
                message: 'Please register/apply for this expo first before reserving a booth'
            });
        }

        if (application.status !== 'approved') {
            application.preferredBooth = booth._id;
            application.preferredBoothType = booth.type;
            await application.save();
            return res.status(400).json({
                success: false,
                message: `Your application status is "${application.status}". Booth ${booth.boothNumber} has been saved as your preferred booth once approved.`
            });
        }

        // Release any previously reserved booth by this exhibitor in the same expo
        await Booth.updateMany(
            { expo: booth.expo, reservedBy: req.user.id },
            {
                $set: {
                    status: 'available',
                    reservedBy: null,
                    exhibitorProfile: null
                }
            }
        );

        const profile = await ExhibitorProfile.findOne({ user: req.user.id });

        booth.status = 'reserved';
        booth.reservedBy = req.user.id;
        booth.exhibitorProfile = profile ? profile._id : null;
        if ((!booth.showcasedProducts || booth.showcasedProducts.length === 0) && profile?.productsServices?.length) {
            booth.showcasedProducts = profile.productsServices.map(p => ({
                name: p.name,
                category: p.category || 'Product',
                description: p.description || ''
            }));
        }
        await booth.save();

        application.assignedBooth = booth._id;
        await application.save();

        const populatedBooth = await Booth.findById(booth._id)
            .populate('expo', 'title startDate endDate location venue')
            .populate('exhibitorProfile', 'companyName industry logoUrl');

        return res.status(200).json({
            success: true,
            message: `Booth ${booth.boothNumber} reserved successfully`,
            data: populatedBooth
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to reserve booth', error: error.message });
    }
};

const releaseBooth = async (req, res) => {
    try {
        const { boothId } = req.params;
        const booth = await Booth.findById(boothId);
        if (!booth) {
            return res.status(404).json({ success: false, message: 'Booth not found' });
        }
        if (!booth.reservedBy || booth.reservedBy.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'You can only release your own booth' });
        }

        booth.status = 'available';
        booth.reservedBy = null;
        booth.exhibitorProfile = null;
        booth.showcasedProducts = [];
        booth.staffInfo = [];
        booth.boothNotes = '';
        await booth.save();

        await ExhibitorApplication.updateOne(
            { expo: booth.expo, user: req.user.id, assignedBooth: booth._id },
            { $set: { assignedBooth: null } }
        );

        return res.status(200).json({ success: true, message: `Booth ${booth.boothNumber} released` });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to release booth', error: error.message });
    }
};

const getMyBooths = async (req, res) => {
    try {
        const booths = await Booth.find({ reservedBy: req.user.id })
            .populate('expo', 'title theme startDate endDate location venue status floorPlan')
            .populate('exhibitorProfile', 'companyName industry logoUrl')
            .sort({ updatedAt: -1 });

        return res.status(200).json({ success: true, count: booths.length, data: booths });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch your booths', error: error.message });
    }
};

const updateBoothDetails = async (req, res) => {
    try {
        const { boothId } = req.params;
        const { showcasedProducts, staffInfo, boothNotes, status } = req.body;

        const booth = await Booth.findById(boothId);
        if (!booth) {
            return res.status(404).json({ success: false, message: 'Booth not found' });
        }

        if (!booth.reservedBy || booth.reservedBy.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'You can only manage details of your own booth' });
        }

        if (Array.isArray(showcasedProducts)) {
            booth.showcasedProducts = showcasedProducts;
        }
        if (Array.isArray(staffInfo)) {
            booth.staffInfo = staffInfo;
        }
        if (typeof boothNotes === 'string') {
            booth.boothNotes = boothNotes;
        }
        if (status && ['reserved', 'occupied'].includes(status)) {
            booth.status = status;
        }

        await booth.save();

        const populated = await Booth.findById(booth._id)
            .populate('expo', 'title theme startDate endDate location venue status')
            .populate('exhibitorProfile', 'companyName industry logoUrl');

        return res.status(200).json({
            success: true,
            message: 'Booth details updated successfully',
            data: populated
        });
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Failed to update booth details', error: error.message });
    }
};

const getNeighboringExhibitors = async (req, res) => {
    try {
        const { expoId } = req.query;
        const myBooths = await Booth.find({ reservedBy: req.user.id }).lean();
        const targetExpoIds = expoId
            ? [expoId]
            : [...new Set(myBooths.map(b => b.expo.toString()))];

        const query = {
            reservedBy: { $ne: null, $nin: [req.user.id] },
            status: { $in: ['reserved', 'occupied'] }
        };
        if (targetExpoIds.length > 0) {
            query.expo = { $in: targetExpoIds };
        }

        const neighborBooths = await Booth.find(query)
            .populate('expo', 'title location startDate endDate')
            .populate('reservedBy', 'name email role')
            .populate('exhibitorProfile', 'companyName industry tagline description logoUrl website contactPerson contactEmail contactPhone productsServices socialLinks')
            .sort({ row: 1, col: 1 })
            .lean();

        const formatted = neighborBooths.map(nb => {
            const myBoothInSameExpo = myBooths.find(mb => mb.expo.toString() === nb.expo?._id?.toString());
            const isAdjacent = myBoothInSameExpo
                ? Math.abs(myBoothInSameExpo.row - nb.row) + Math.abs(myBoothInSameExpo.col - nb.col) === 1
                : false;
            return {
                ...nb,
                isAdjacent,
                myBoothNumber: myBoothInSameExpo ? myBoothInSameExpo.boothNumber : null
            };
        });

        return res.status(200).json({ success: true, count: formatted.length, data: formatted });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to load neighboring exhibitors', error: error.message });
    }
};

// Admin endpoints for approving/rejecting exhibitor applications
const getAllApplications = async (req, res) => {
    try {
        const filter = {};
        if (req.query.status) filter.status = req.query.status;
        if (req.query.expoId) filter.expo = req.query.expoId;

        const applications = await ExhibitorApplication.find(filter)
            .populate('user', 'name email role')
            .populate('expo', 'title startDate endDate location')
            .populate('preferredBooth', 'boothNumber zone type status')
            .populate('assignedBooth', 'boothNumber zone type status')
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, count: applications.length, data: applications });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch applications', error: error.message });
    }
};

const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, adminRemarks, assignedBoothId } = req.body;

        if (!['pending', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const application = await ExhibitorApplication.findById(id);
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        application.status = status;
        if (typeof adminRemarks === 'string') application.adminRemarks = adminRemarks;

        const targetBoothId = assignedBoothId || (status === 'approved' ? application.preferredBooth : null);
        if (status === 'approved' && targetBoothId) {
            const booth = await Booth.findOne({ _id: targetBoothId, expo: application.expo });
            if (booth && booth.status === 'available') {
                booth.status = 'reserved';
                booth.reservedBy = application.user;
                booth.exhibitorProfile = application.exhibitorProfile;
                await booth.save();
                application.assignedBooth = booth._id;
            }
        }

        await application.save();

        const updated = await ExhibitorApplication.findById(application._id)
            .populate('expo', 'title startDate endDate location')
            .populate('assignedBooth', 'boothNumber zone type status');

        return res.status(200).json({
            success: true,
            message: `Application ${status} successfully`,
            data: updated
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update application status', error: error.message });
    }
};

module.exports = {
    getMyProfile,
    upsertMyProfile,
    applyForExpo,
    getMyApplications,
    withdrawApplication,
    reserveBooth,
    releaseBooth,
    getMyBooths,
    updateBoothDetails,
    getNeighboringExhibitors,
    getAllApplications,
    updateApplicationStatus
};
