import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import type { AppDispatch, RootState } from '../../store';
import { createUser, updateUser, deleteUser, linkUsers, unlinkUsers, fetchUsers } from '../../store/slices/usersSlice';
import { Plus, Edit, Trash2, User, Search, Link, Unlink } from 'lucide-react';
import toast from 'react-hot-toast';

interface UserFormData {
  username: string;
  age: number;
  hobbies: string;
}

const UserManagement: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { users, loading } = useSelector((state: RootState) => state.users);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [linkingMode, setLinkingMode] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<UserFormData>();

  // Load users on component mount
  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onSubmit = async (data: UserFormData) => {
    try {
      const hobbies = data.hobbies.split(',').map(h => h.trim()).filter(h => h);
      
      if (editingUser) {
        await dispatch(updateUser({
          id: editingUser,
          userData: { username: data.username, age: Number(data.age), hobbies }
        })).unwrap();
        toast.success('User updated successfully!');
      } else {
        await dispatch(createUser({
          username: data.username,
          age: Number(data.age),
          hobbies
        })).unwrap();
        toast.success('User created successfully!');
      }
      
      // Refresh users after creating/updating
      dispatch(fetchUsers());
      reset();
      setEditingUser(null);
      setShowForm(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save user');
    }
  };

  const handleEdit = (user: any) => {
    setEditingUser(user._id);
    reset({
      username: user.username,
      age: user.age,
      hobbies: user.hobbies.join(', ')
    });
    setShowForm(true);
  };

  const handleDelete = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await dispatch(deleteUser(userId)).unwrap();
        toast.success('User deleted successfully!');
        // Refresh users after deletion
        dispatch(fetchUsers());
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete user');
      }
    }
  };

  const startLinking = (userId: string) => {
    setLinkingMode(userId);
    const user = users.find(u => u._id === userId);
    toast.success(`Click on another user to link with ${user?.username}`);
  };

  const handleUserClick = async (targetUserId: string) => {
    if (linkingMode && linkingMode !== targetUserId) {
      try {
        await dispatch(linkUsers({ userId: linkingMode, friendId: targetUserId })).unwrap();
        toast.success('Users linked successfully!');
        
        // Refresh both users list and graph data
        dispatch(fetchUsers());
        
        setLinkingMode(null);
      } catch (error: any) {
        toast.error(error.message || 'Failed to link users');
        setLinkingMode(null);
      }
    }
  };

  const handleUnlink = async (userId: string) => {
    const user = users.find(u => u._id === userId);
    if (!user || user.friends.length === 0) {
      toast.error('User has no friends to unlink');
      return;
    }

    // Show friend list for selection
    const friendList = user.friends.map(friendId => {
      const friend = users.find(u => u._id === friendId);
      return friend?.username || 'Unknown User';
    }).join('\n');

    const friendName = prompt(
      `Unlink ${user.username} from which friend?\n\nAvailable friends:\n${friendList}`
    );
    
    if (friendName) {
      const friend = users.find(u => u.username === friendName && user.friends.includes(u._id));
      if (friend) {
        try {
          await dispatch(unlinkUsers({ userId, friendId: friend._id })).unwrap();
          toast.success('Users unlinked successfully!');
          // Refresh users after unlinking
          dispatch(fetchUsers());
        } catch (error: any) {
          toast.error(error.message || 'Failed to unlink users');
        }
      } else {
        toast.error('Friend not found or not connected to this user');
      }
    }
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setLinkingMode(null);
    setShowForm(false);
    reset();
  };

  return (
    <div className="w-96 bg-white shadow-lg h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Users ({users.length})
          </h2>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add User
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {linkingMode && (
          <div className="mt-3 p-2 bg-blue-100 border border-blue-300 rounded-lg">
            <p className="text-sm text-blue-800">
              🔗 Linking mode active - Click on another user to create friendship
            </p>
            <button
              onClick={() => setLinkingMode(null)}
              className="text-xs text-blue-600 underline mt-1"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* User Form */}
      {showForm && (
        <div className="p-4 border-b bg-gray-50">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username *
              </label>
              <input
                {...register('username', { required: 'Username is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter username"
              />
              {errors.username && (
                <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Age *
              </label>
              <input
                type="number"
                {...register('age', { 
                  required: 'Age is required',
                  min: { value: 0, message: 'Age must be positive' },
                  max: { value: 150, message: 'Age must be reasonable' }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter age"
              />
              {errors.age && (
                <p className="text-red-500 text-xs mt-1">{errors.age.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hobbies
              </label>
              <input
                {...register('hobbies')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Comma separated hobbies"
              />
              <p className="text-xs text-gray-500 mt-1">
                Example: reading, gaming, sports
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {editingUser ? 'Update' : 'Create'} User
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center items-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredUsers.length > 0 ? (
          filteredUsers.map((user) => (
            <div
              key={user._id}
              className={`p-4 border-b transition-colors cursor-pointer ${
                linkingMode === user._id 
                  ? 'bg-blue-100 border-blue-300' 
                  : linkingMode 
                  ? 'hover:bg-blue-50' 
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => linkingMode && handleUserClick(user._id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    user.popularityScore > 5 
                      ? 'bg-yellow-100 text-yellow-600 border-2 border-yellow-400' 
                      : user.popularityScore > 2
                      ? 'bg-green-100 text-green-600 border-2 border-green-400'
                      : 'bg-blue-100 text-blue-600 border-2 border-blue-400'
                  }`}>
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{user.username}</h3>
                    <p className="text-sm text-gray-600">
                      Age: {user.age} | Score: <strong>{user.popularityScore.toFixed(1)}</strong>
                    </p>
                    <p className="text-xs text-gray-500">
                      Hobbies: {user.hobbies.join(', ') || 'None'}
                    </p>
                    <p className="text-xs text-gray-500">
                      Friends: {user.friends.length}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startLinking(user._id);
                    }}
                    className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                    title="Link with another user"
                  >
                    <Link className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUnlink(user._id);
                    }}
                    className="p-2 text-orange-600 hover:bg-orange-100 rounded-lg transition-colors"
                    title="Unlink from friends"
                  >
                    <Unlink className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(user);
                    }}
                    className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(user._id);
                    }}
                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 p-8">
            {users.length === 0 ? 'No users yet. Create your first user!' : 'No users found matching your search'}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;