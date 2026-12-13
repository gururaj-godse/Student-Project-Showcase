
const Project = require("../models/Project");

// SUBMIT PROJECT
exports.createProject = async (req, res) => {
    try {
        const {
            title,
            description,
            technologies,
            githubLink,
            demoLink
        } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                message: "Title and description are required"
            });
        }

        const project = await Project.create({
            title,
            description,
            technologies: technologies || [],
            githubLink,
            demoLink,
            owner: req.user.id
        });

        res.status(201).json({
            message: "Project submitted successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET ALL PROJECTS + SEARCH
exports.getProjects = async (req, res) => {
    try {
        const { search } = req.query;

        let filter = {};

        if (search) {
            filter = {
                $or: [
                    { title: { $regex: search, $options: "i" } },
                    { description: { $regex: search, $options: "i" } },
                    { technologies: { $regex: search, $options: "i" } }
                ]
            };
        }

        const projects = await Project.find(filter)
            .populate("owner", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: projects.length,
            projects
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET MY PROJECTS
exports.getMyProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            owner: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: projects.length,
            projects
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// UPDATE / RESUBMIT PROJECT
exports.updateProject = async (req, res) => {
    try {
        const { projectId } = req.params;

        const {
            title,
            description,
            technologies,
            githubLink,
            demoLink
        } = req.body;

        if (title !== undefined && !title.trim()) {
            return res.status(400).json({
                message: "Project title cannot be empty"
            });
        }

        if (description !== undefined && !description.trim()) {
            return res.status(400).json({
                message: "Project description cannot be empty"
            });
        }

        const updateData = {};

        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;

        if (technologies !== undefined) {
            updateData.technologies = Array.isArray(technologies)
                ? technologies
                : technologies.split(",").map(item => item.trim()).filter(Boolean);
        }

        if (githubLink !== undefined) updateData.githubLink = githubLink;
        if (demoLink !== undefined) updateData.demoLink = demoLink;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "No project details provided for update"
            });
        }

        const project = await Project.findOneAndUpdate(
            {
                _id: projectId,
                owner: req.user.id
            },
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found or you are not authorized to update it"
            });
        }

        res.status(200).json({
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
