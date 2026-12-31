import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { validateProfile } from "../utils/validate.js"

//register
export const registerUser = async (req, res) => {
    try {
        const {name, email, password} = req.body;

        // Once the app has an owner, new accounts are only created from the Team page
        const ownerExists = await User.exists({ role: "owner" });
        if (ownerExists) {
            return res.status(403).json({ message: "Registration is closed. Ask the owner to create your account." });
        }

        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters" });
        }

        //check existing user
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" })
        }

        //hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        //first user becomes owner, everyone else is a member
        const userCount = await User.countDocuments()
        const role = userCount === 0 ? "owner" : "member"

        //create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
        })

        //generate token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
            expiresIn: "7d"
        });

        res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } })
    } catch (error) {
        res.status(500).json({message: error.message})
    }
}

//Login 

export const loginUser = async (req, res) => {
    try {
        const {email, password} = req.body;

        //find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" })
        }

        //password compare
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch) {
            return res.status(400).json({ message: "Invalid Credentials" })
        }

        //generate token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
            expiresIn: "7d"
        })
        res.status(200).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
        } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

//getMe
export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        res.status(200).json(user)
    }catch (error) {
        res.status(500).json({ message: error.message })
    }
}

//getUser

export const getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.json(users);
    } catch (err){
        res.status(500).json({message: "Server error"});
    }
}

// Admin/owner create new accounts from the Team page (route is protected by authorizeRoles)
export const createUser = async (req, res) => {
    try {
        const validationError = validateProfile(req.body);
        if (validationError) return res.status(400).json({ message: validationError });

        const { password, role = "member" } = req.body;
        const name = req.body.name.trim();
        const email = req.body.email.trim();

        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters" });
        }
        if (!["admin", "member"].includes(role)) {
            return res.status(400).json({ message: "Invalid role" });
        }
        if (role === "admin" && req.user.role !== "owner") {
            return res.status(403).json({ message: "Only the owner can create an admin" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "Email is already in use" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashedPassword, role });

        // Never send the password (not even the hash) in the response
        res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });
    } catch (error) {
        console.log("Error in createUser controller", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

// Only the owner can change roles (route is protected by authorizeRoles)
export const updateUserRole = async (req, res) => {
    try {
        const role = req.body?.role;
        if (!["admin", "member"].includes(role)) {
            return res.status(400).json({ message: "Invalid role" });
        }

        // Otherwise the app could be left with no owner
        if (req.params.id === req.user.id) {
            return res.status(400).json({ message: "You cannot change your own role" });
        }

        const user = await User.findById(req.params.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        if (user.role === "owner") {
            return res.status(403).json({ message: "The owner's role cannot be changed" });
        }

        user.role = role;
        await user.save();
        res.status(200).json(user);
    } catch (error) {
        console.log("Error in updateUserRole controller", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function deleteUser(req, res) {
    try {
        const user = await User.findById(req.params.id)
        if(!user) return res.status(404).json({message: "User not found"})

        // Users delete their own account from Settings, not from here
        if(user._id.toString() === req.user.id) {
            return res.status(400).json({message: "You cannot remove yourself"})
        }

        // Only an owner can remove an owner, an admin cannot
        if(user.role === "owner" && req.user.role !== "owner") {
            return res.status(403).json({message: "Admin cannot delete the owner"})
        }

        await user.deleteOne()
        res.status(200).json({message: "User deleted successfully"})
    }   catch (error) {
        console.log("Error in deleteUser controller", error);

        res.status(500).json({message: "Internal server error"})
    }
}

export const updateAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: req.file.path },
      { new: true }
    ).select("-password");
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removeAvatar = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: "" },
      { new: true }
    ).select("-password");
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword) {
            return res.status(400).json({ message: "Current password is required" })
        }
        if (typeof newPassword !== "string" || newPassword.length < 8) {
            return res.status(400).json({ message: "New password must be at least 8 characters" })
        }
        if (newPassword === currentPassword) {
            return res.status(400).json({ message: "New password must be different from current password" })
        }

        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const isMatchPassword = await bcrypt.compare(currentPassword, user.password);
        if (!isMatchPassword) {
            return res.status(400).json({ message: "Current password is incorrect" })
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.passwordChangedAt = new Date();
        await user.save();

        return res.status(200).json({ message: "Password updated successfully", passwordChangedAt: user.passwordChangedAt });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
}

export const updateProfile = async (req, res) => {
    try {
        const validationError = validateProfile(req.body);
        if (validationError) return res.status(400).json({ message: validationError });

        const name = req.body.name.trim();
        const email = req.body.email.trim();

        // Check that the email is not used by another user
        const emailTaken = await User.findOne({ email, _id: { $ne: req.user.id } });
        if (emailTaken) return res.status(400).json({ message: "Email is already in use" });

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name, email },
            { new: true }
        ).select("-password");
        
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

export const updateNotifications = async (req, res) => {
    try {
        // Only these 4 settings can change, anything else in the body is ignored
        const allowed = ["taskAssigned", "dueReminder", "projectUpdates", "memberJoined"];
        const changes = {};
        for (const key of allowed) {
            if (typeof req.body?.[key] === "boolean") changes[`notifications.${key}`] = req.body[key];
        }
        if (Object.keys(changes).length === 0) return res.status(400).json({ message: "Nothing to update" });

        const user = await User.findByIdAndUpdate(req.user.id, { $set: changes }, { new: true });
        if (!user) return res.status(404).json({ message: "User not found" });
        res.status(200).json(user.notifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

export const deleteAccount = async (req, res) => {
    try {
        const { password } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        if (!password) {
            return res.status(400).json({ message: "Password is required" })
        }

        const isMatchPassword = await bcrypt.compare(password, user.password);
        if (!isMatchPassword) {
            return res.status(400).json({ message: "Password is incorrect" })
        }

        // Without this, the app could be left with no owner
        if (user.role === "owner") {
            return res.status(400).json({ message: "Owner account cannot be deleted" })
        }

        await User.findByIdAndDelete(req.user.id);

        return res.status(200).json({ message: "Account deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}