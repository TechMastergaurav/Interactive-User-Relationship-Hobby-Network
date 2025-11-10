import User, { IUser } from "../models/Users";

export const calculatePopularity = async (user: IUser): Promise<number> => {
  try {
  
    const populatedUser = await User.findById(user._id)
      .populate<{ friends: IUser[] }>("friends", "hobbies");
    
    if (!populatedUser) return 0;

    const userHobbies = new Set(populatedUser.hobbies);
    const uniqueFriends = new Set(populatedUser.friends.map(f => f._id.toString())).size;

    let sharedHobbyCount = 0;
    
    populatedUser.friends.forEach(friend => {
      friend.hobbies.forEach(hobby => {
        if (userHobbies.has(hobby)) {
          sharedHobbyCount++;
        }
      });
    });

    return uniqueFriends + (sharedHobbyCount * 0.5);
  } catch (error) {
    console.error("Error calculating popularity:", error);
    return 0;
  }
};
