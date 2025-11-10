import { Request, Response } from "express";
import User from "../models/Users";
import { calculatePopularity } from "../services/popularityService";

export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find().populate("friends", "username age hobbies");
    const usersWithPopularity = await Promise.all(
      users.map(async (user) => {
        const popularityScore = await calculatePopularity(user);
        return {
          ...user.toObject(),
          popularityScore,
        };
      })
    );
    res.json(usersWithPopularity);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users" });
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const { username, age, hobbies = [] } = req.body;
    
    if (!username?.trim() || age === undefined) {
      return res.status(400).json({ message: "Username and age are required" });
    }
    
    if (typeof age !== 'number' || age < 0 || age > 150) {
      return res.status(400).json({ message: "Age must be a valid number between 0 and 150" });
    }

    const existingUser = await User.findOne({ username: username.trim() });
    if (existingUser) {
      return res.status(409).json({ message: "Username already exists" });
    }

    const user = await User.create({ 
      username: username.trim(), 
      age, 
      hobbies: Array.isArray(hobbies) ? hobbies : [] 
    });
    
    const popularityScore = await calculatePopularity(user);
    res.status(201).json({ ...user.toObject(), popularityScore });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    ).populate("friends", "username age hobbies");
    
    if (!user) return res.status(404).json({ message: "User not found" });
    
    const popularityScore = await calculatePopularity(user);
    res.json({ ...user.toObject(), popularityScore });
  } catch (error) {
    res.status(500).json({ message: "Error updating user" });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    
    if (user.friends.length > 0) {
      return res.status(409).json({ 
        message: "Cannot delete user with existing friendships. Unlink friends first." 
      });
    }
    
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting user" });
  }
};

export const linkUsers = async (req: Request, res: Response) => {
  try {
    const { friendId } = req.body;
    const { id } = req.params;

    if (!friendId) {
      return res.status(400).json({ message: "friendId is required" });
    }

    if (id === friendId) {
      return res.status(400).json({ message: "User cannot befriend themselves" });
    }

    const user = await User.findById(id);
    const friend = await User.findById(friendId);

    if (!user || !friend) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if friendship already exists in either direction
    if (user.friends.includes(friend._id) || friend.friends.includes(user._id)) {
      return res.status(409).json({ message: "Users are already friends" });
    }

    // Create bidirectional relationship
    user.friends.push(friend._id);
    friend.friends.push(user._id);
    
    await user.save();
    await friend.save();

    // Return updated users with popularity scores
    const updatedUser = await User.findById(id).populate("friends", "username age hobbies");
    const updatedFriend = await User.findById(friendId).populate("friends", "username age hobbies");
    
    const userPopularity = await calculatePopularity(updatedUser!);
    const friendPopularity = await calculatePopularity(updatedFriend!);

    res.json({ 
      message: "Users linked successfully",
      users: [
        { ...updatedUser!.toObject(), popularityScore: userPopularity },
        { ...updatedFriend!.toObject(), popularityScore: friendPopularity }
      ]
    });
  } catch (error) {
    res.status(500).json({ message: "Error linking users" });
  }
};

export const unlinkUsers = async (req: Request, res: Response) => {
  try {
    const { friendId } = req.body;
    const { id } = req.params;

    if (!friendId) {
      return res.status(400).json({ message: "friendId is required" });
    }

    const user = await User.findById(id);
    const friend = await User.findById(friendId);
    
    if (!user || !friend) {
      return res.status(404).json({ message: "User not found" });
    }

    // Remove bidirectional relationship
    user.friends = user.friends.filter(fid => fid.toString() !== friendId);
    friend.friends = friend.friends.filter(fid => fid.toString() !== id);
    
    await user.save();
    await friend.save();

    // Return updated users with popularity scores
    const updatedUser = await User.findById(id).populate("friends", "username age hobbies");
    const updatedFriend = await User.findById(friendId).populate("friends", "username age hobbies");
    
    const userPopularity = await calculatePopularity(updatedUser!);
    const friendPopularity = await calculatePopularity(updatedFriend!);

    res.json({ 
      message: "Users unlinked successfully",
      users: [
        { ...updatedUser!.toObject(), popularityScore: userPopularity },
        { ...updatedFriend!.toObject(), popularityScore: friendPopularity }
      ]
    });
  } catch (error) {
    res.status(500).json({ message: "Error unlinking users" });
  }
};

// NEW: Graph endpoint for React Flow
export const getGraphData = async (req: Request, res: Response) => {
  try {
    const users = await User.find().populate("friends", "username age hobbies");
    
    const nodes = await Promise.all(
      users.map(async (user) => {
        const popularityScore = await calculatePopularity(user);
        return {
          id: user._id.toString(),
          type: popularityScore > 5 ? 'highScoreNode' : 'lowScoreNode',
          position: { x: Math.random() * 500, y: Math.random() * 500 }, // Random positions for demo
          data: { 
            label: user.username,
            age: user.age,
            hobbies: user.hobbies,
            popularityScore 
          }
        };
      })
    );

    const edges = [];
    const addedEdges = new Set();

    for (const user of users) {
      for (const friendId of user.friends) {
        const edgeId = [user._id.toString(), friendId.toString()].sort().join('-');
        
        if (!addedEdges.has(edgeId)) {
          edges.push({
            id: edgeId,
            source: user._id.toString(),
            target: friendId.toString(),
            type: 'smoothstep'
          });
          addedEdges.add(edgeId);
        }
      }
    }

    res.json({ nodes, edges });
  } catch (error) {
    res.status(500).json({ message: "Error generating graph data" });
  }
};
