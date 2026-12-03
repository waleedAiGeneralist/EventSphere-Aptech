const Message = require('../models/Message');
const User = require('../models/User');
const ExhibitorProfile = require('../models/ExhibitorProfile');
const Booth = require('../models/Booth');

const getContacts = async (req, res) => {
    try {
        const organizers = await User.find({ role: 'admin' }).select('name email role').lean();

        const exhibitorUsers = await User.find({
            _id: { $ne: req.user.id },
            role: { $in: ['exhibutor', 'exhibitor'] }
        }).select('name email role').lean();

        const profiles = await ExhibitorProfile.find({
            user: { $in: exhibitorUsers.map(u => u._id) }
        }).lean();

        const booths = await Booth.find({
            reservedBy: { $in: exhibitorUsers.map(u => u._id) }
        }).populate('expo', 'title').lean();

        const exhibitors = exhibitorUsers.map(u => {
            const prof = profiles.find(p => p.user.toString() === u._id.toString());
            const userBooths = booths.filter(b => b.reservedBy?.toString() === u._id.toString());
            return {
                _id: u._id,
                name: u.name,
                email: u.email,
                role: u.role,
                companyName: prof?.companyName || u.name,
                industry: prof?.industry || 'Exhibitor',
                logoUrl: prof?.logoUrl || '',
                contactEmail: prof?.contactEmail || u.email,
                contactPhone: prof?.contactPhone || '',
                website: prof?.website || '',
                booths: userBooths.map(b => ({
                    boothId: b._id,
                    boothNumber: b.boothNumber,
                    zone: b.zone,
                    expoId: b.expo?._id,
                    expoTitle: b.expo?.title || ''
                }))
            };
        });

        return res.status(200).json({
            success: true,
            data: { organizers, exhibitors }
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to load contacts', error: error.message });
    }
};

const getMessages = async (req, res) => {
    try {
        const messages = await Message.find({
            $or: [{ sender: req.user.id }, { recipient: req.user.id }]
        })
            .populate('sender', 'name email role')
            .populate('recipient', 'name email role')
            .populate('expo', 'title')
            .populate('booth', 'boothNumber zone')
            .sort({ createdAt: -1 })
            .lean();

        const userIds = [
            ...new Set(
                messages.flatMap(m => [m.sender?._id?.toString(), m.recipient?._id?.toString()]).filter(Boolean)
            )
        ];
        const profiles = await ExhibitorProfile.find({ user: { $in: userIds } })
            .select('user companyName industry logoUrl')
            .lean();

        const enriched = messages.map(m => {
            const senderProfile = profiles.find(p => p.user.toString() === m.sender?._id?.toString());
            const recipientProfile = profiles.find(p => p.user.toString() === m.recipient?._id?.toString());
            return {
                ...m,
                senderCompany: senderProfile?.companyName || null,
                recipientCompany: recipientProfile?.companyName || null
            };
        });

        const unreadCount = enriched.filter(
            m => m.recipient?._id?.toString() === req.user.id && !m.read
        ).length;

        return res.status(200).json({
            success: true,
            unreadCount,
            count: enriched.length,
            data: enriched
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch messages', error: error.message });
    }
};

const sendMessage = async (req, res) => {
    try {
        const { recipientId, expoId, boothId, channelType, subject, body } = req.body;
        if (!recipientId || !subject || !body) {
            return res.status(400).json({ success: false, message: 'Recipient, subject, and message body are required' });
        }

        const recipientUser = await User.findById(recipientId);
        if (!recipientUser) {
            return res.status(404).json({ success: false, message: 'Recipient user not found' });
        }

        const inferredChannel = channelType || (recipientUser.role === 'admin' ? 'organizer_support' : 'exhibitor_collab');

        const message = await Message.create({
            sender: req.user.id,
            recipient: recipientId,
            expo: expoId || null,
            booth: boothId || null,
            channelType: inferredChannel,
            subject: subject.trim(),
            body: body.trim()
        });

        const populated = await Message.findById(message._id)
            .populate('sender', 'name email role')
            .populate('recipient', 'name email role')
            .populate('expo', 'title')
            .populate('booth', 'boothNumber zone');

        return res.status(201).json({
            success: true,
            message: 'Message sent successfully',
            data: populated
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to send message', error: error.message });
    }
};

const markAsRead = async (req, res) => {
    try {
        const msg = await Message.findById(req.params.id);
        if (!msg) {
            return res.status(404).json({ success: false, message: 'Message not found' });
        }
        if (msg.recipient.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to mark this message as read' });
        }
        msg.read = true;
        await msg.save();
        return res.status(200).json({ success: true, data: msg });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update message', error: error.message });
    }
};

module.exports = { getContacts, getMessages, sendMessage, markAsRead };
