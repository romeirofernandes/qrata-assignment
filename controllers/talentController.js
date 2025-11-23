import fs from 'fs';
import Talent from '../models/Talent.js';

export const createTalent = async (req, res) => {
    try {
        const { name, email, contact, notice_period } = req.body;

        if (!name || !email || !contact || !notice_period) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ 
                error: "Validation failed",
                details: [{ field: "all", message: "All fields (name, email, contact, notice_period) are required" }]
            });
        }

        if (!/\S+@\S+\.\S+/.test(email)) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ 
                error: "Validation failed",
                details: [{ field: "email", message: "Invalid email format" }]
            });
        }

        const validNoticePeriods = ["immediate", "1_month", "45_days", "3_months"];
        if (!validNoticePeriods.includes(notice_period)) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ 
                error: "Validation failed",
                details: [{ field: "notice_period", message: `Notice period must be one of: ${validNoticePeriods.join(', ')}` }]
            });
        }

        if (!req.file) {
            return res.status(400).json({ 
                error: "Validation failed",
                details: [{ field: "resume", message: "Resume (PDF) is required" }]
            });
        }

        const existing = await Talent.findOne({ email });
        if (existing) {
            fs.unlinkSync(req.file.path);
            return res.status(400).json({ 
                error: "Duplicate entry",
                details: [{ field: "email", message: "Email already exists" }]
            });
        }

        const talent = await Talent.create({
            name,
            email,
            contact,
            notice_period,
            resume_path: req.file.path,
            resume_filename: req.file.filename
        });

        res.status(201).json({
            id: talent._id,
            message: "Talent created successfully"
        });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);

        res.status(500).json({ error: error.message });
    }
};

export const updateTalent = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, contact, notice_period } = req.body;

        if (email && !/\S+@\S+\.\S+/.test(email)) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ 
                error: "Validation failed",
                details: [{ field: "email", message: "Invalid email format" }]
            });
        }

        const validNoticePeriods = ["immediate", "1_month", "45_days", "3_months"];
        if (notice_period && !validNoticePeriods.includes(notice_period)) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ 
                error: "Validation failed",
                details: [{ field: "notice_period", message: `Notice period must be one of: ${validNoticePeriods.join(', ')}` }]
            });
        }

        const updates = {};
        if (name) updates.name = name;
        if (email) updates.email = email;
        if (contact) updates.contact = contact;
        if (notice_period) updates.notice_period = notice_period;

        if (req.file) {
            updates.resume_path = req.file.path;
            updates.resume_filename = req.file.filename;
        }

        const talent = await Talent.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true
        });

        if (!talent) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(404).json({ 
                error: "Not found",
                details: [{ field: "id", message: "Talent not found" }]
            });
        }

        res.json(talent);
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        if (error.name === 'CastError') {
            return res.status(400).json({ 
                error: "Invalid ID",
                details: [{ field: "id", message: "Invalid talent ID format" }]
            });
        }
        res.status(500).json({ error: error.message });
    }
};

export const getTalent = async (req, res) => {
    try {
        const talent = await Talent.findById(req.params.id);

        if (!talent) {
            return res.status(404).json({ 
                error: "Not found",
                details: [{ field: "id", message: "Talent not found" }]
            });
        }

        res.json(talent);
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ 
                error: "Invalid ID",
                details: [{ field: "id", message: "Invalid talent ID format" }]
            });
        }
        res.status(500).json({ error: error.message });
    }
};