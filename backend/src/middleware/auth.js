import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if(!token) {
            return res.status(401).json({ message: "Not authorized, no token" })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Read the role and workspace from the database, never from the token or the request
        const user = await User.findById(decoded.id).select("role workspace");
        if (!user) {
            return res.status(401).json({ message: "Not authorized, user not found" })
        }

        req.user = { id: user.id, role: user.role, workspace: user.workspace?.toString() };
        next();
    } catch (error) {
        res.status(401).json({ message: "Not authorized, token failed" })
    }
}

export default protect;