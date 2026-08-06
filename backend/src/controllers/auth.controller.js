import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"

//register
export const registerUser = async (req, res) => {
    try {
        const {name, email, password} = req.body;   

        //check existing user
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" })
        }

        //hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        //create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        })

        //generate token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: "7d"
        });

        res.status(201).json({ token, user: {id: user._id, name: user.name, email: user.email } })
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

export async function deleteUser(req, res) {
    try {
        const deleteUser = await User.findByIdAndDelete(req.params.id)
        if(!deleteUser) return res.status(404).json({message: "User not found"})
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

        const user = await User.findById(req.user.id);
        if (!currentPassword) {
            return res.status(400).json({ message: "Invalid password" })
        }

        const isMatchPassword = await bcrypt.compare(currentPassword, user.password);
        if (!isMatchPassword) {
            return res.status(400).json({ message: "Invalid Credentials" })
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        return res.status(200).json({ message: "Password updated successfully" });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
}

export const updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body;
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

export const deleteAccount = async (req, res) => {
    try {
        const { password } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        if (!password) {
            return res.status(400).json({ message: "Invalid password" })
        }

        const isMatchPassword = await bcrypt.compare(password, user.password);
        if (!isMatchPassword) {
            return res.status(400).json({ message: "Invalid Credentials" })
        }

        await User.findByIdAndDelete(req.user.id);

        return res.status(200).json({ message: "Account deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}