
const db = require("../database/db");

// Get all internships with pagination, filtering and search
exports.getAllInternships = (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
        const offset = (page - 1) * limit;

        const { domain, mode, search } = req.query;

        let query = "SELECT * FROM internships";
        let countQuery = "SELECT COUNT(*) AS count FROM internships";

        const params = [];
        const conditions = [];

        if (domain) {
            conditions.push("LOWER(domain) = LOWER(?)");
            params.push(domain.trim());
        }

        if (mode) {
            conditions.push("LOWER(mode) = LOWER(?)");
            params.push(mode.trim());
        }

        if (search) {
            conditions.push("LOWER(title) LIKE LOWER(?)");
            params.push(`%${search.trim()}%`);
        }

        if (conditions.length > 0) {
            const whereClause = " WHERE " + conditions.join(" AND ");
            query += whereClause;
            countQuery += whereClause;
        }

        query += " LIMIT ? OFFSET ?";

        const internships = db.prepare(query).all(
            ...params,
            limit,
            offset
        );

        const total = db.prepare(countQuery).get(...params).count;

        const formattedInternships = internships.map((internship) => ({
            ...internship,
            skills: JSON.parse(internship.skills)
        }));

        res.status(200).json({
            success: true,
            count: formattedInternships.length,
            totalRecords: total,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            data: formattedInternships
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch internships",
            error: error.message
        });
    }
};


// Get internship by ID
exports.getInternshipById = (req, res) => {
    try {
        const { id } = req.params;

        const internship = db.prepare(
            "SELECT * FROM internships WHERE id = ?"
        ).get(id);

        if (!internship) {
            return res.status(404).json({
                success: false,
                message: "Internship not found"
            });
        }

        internship.skills = JSON.parse(internship.skills);

        res.status(200).json({
            success: true,
            data: internship
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch internship",
            error: error.message
        });
    }
};


// Create a new internship
exports.createInternship = (req, res) => {
    try {
        const {
            id, title, domain, mode,
            location, skills, openings
        } = req.body;

        if (
            !id || typeof id !== "string" ||
            !title || typeof title !== "string" ||
            !domain || typeof domain !== "string" ||
            !mode || typeof mode !== "string" ||
            !location || typeof location !== "string" ||
            !Array.isArray(skills) ||
            skills.length === 0 ||
            !skills.every(skill =>
                typeof skill === "string" && skill.trim() !== ""
            ) ||
            !Number.isInteger(openings) ||
            openings <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or missing internship details"
            });
        }

        const existing = db.prepare(
            "SELECT id FROM internships WHERE id = ?"
        ).get(id.trim());

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Internship ID already exists"
            });
        }

        db.prepare(`
            INSERT INTO internships
            (id, title, domain, mode, location, skills, openings)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
            id.trim(),
            title.trim(),
            domain.trim(),
            mode.trim(),
            location.trim(),
            JSON.stringify(skills),
            openings
        );

        res.status(201).json({
            success: true,
            message: "Internship created successfully",
            data: {
                id: id.trim(),
                title: title.trim(),
                domain: domain.trim(),
                mode: mode.trim(),
                location: location.trim(),
                skills,
                openings
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create internship",
            error: error.message
        });
    }
};


// Update an existing internship
exports.updateInternship = (req, res) => {
    try {
        const { id } = req.params;

        const {
            title, domain, mode,
            location, skills, openings
        } = req.body;

        const existing = db.prepare(
            "SELECT * FROM internships WHERE id = ?"
        ).get(id);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Internship not found"
            });
        }

        if (
            !title || typeof title !== "string" ||
            !domain || typeof domain !== "string" ||
            !mode || typeof mode !== "string" ||
            !location || typeof location !== "string" ||
            !Array.isArray(skills) ||
            skills.length === 0 ||
            !skills.every(skill =>
                typeof skill === "string" && skill.trim() !== ""
            ) ||
            !Number.isInteger(openings) ||
            openings <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or missing internship details"
            });
        }

        db.prepare(`
            UPDATE internships
            SET title = ?,
                domain = ?,
                mode = ?,
                location = ?,
                skills = ?,
                openings = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(
            title.trim(),
            domain.trim(),
            mode.trim(),
            location.trim(),
            JSON.stringify(skills),
            openings,
            id
        );

        res.status(200).json({
            success: true,
            message: "Internship updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update internship",
            error: error.message
        });
    }
};


// Delete an internship
exports.deleteInternship = (req, res) => {
    try {
        const { id } = req.params;

        const existing = db.prepare(
            "SELECT * FROM internships WHERE id = ?"
        ).get(id);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Internship not found"
            });
        }

        db.prepare(
            "DELETE FROM internships WHERE id = ?"
        ).run(id);

        res.status(200).json({
            success: true,
            message: "Internship deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete internship",
            error: error.message
        });
    }
};
