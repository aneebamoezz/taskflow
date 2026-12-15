const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Forbidden: you do not have permission" });
        }
        next();
    };
};

export default authorizeRoles;
