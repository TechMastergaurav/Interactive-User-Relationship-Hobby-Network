import React, { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { updateUser } from '../../store/slices/usersSlice';
import { Search, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

const HobbySidebar: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { users } = useSelector((state: RootState) => state.users);
  const [searchTerm, setSearchTerm] = useState('');
  const [newHobby, setNewHobby] = useState('');

  const allHobbies = Array.from(new Set(users.flatMap(user => user.hobbies))).sort();

  const filteredHobbies = allHobbies.filter(hobby =>
    hobby.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDragStart = (event: React.DragEvent, hobby: string) => {
    event.dataTransfer.setData('application/reactflow/hobby', hobby);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleAddHobby = useCallback(() => {
    if (newHobby.trim() && !allHobbies.includes(newHobby.trim())) {
      setNewHobby('');
    }
  }, [newHobby, allHobbies]);

  const handleDropOnNode = useCallback(async (userId: string, hobby: string) => {
    try {
      const user = users.find(u => u._id === userId);
      if (user && !user.hobbies.includes(hobby)) {
        const updatedHobbies = [...user.hobbies, hobby];
        await dispatch(updateUser({ 
          id: userId, 
          userData: { hobbies: updatedHobbies } 
        })).unwrap();
        toast.success(`Added ${hobby} to ${user.username}`);
      }
    } catch (error) {
      toast.error('Failed to add hobby');
    }
  }, [dispatch, users]);

  // This would be connected to the graph nodes via context or props
  React.useEffect(() => {
    const handleDrop = (event: DragEvent) => {
      const hobby = event.dataTransfer?.getData('application/reactflow/hobby');
      const userId = (event.target as HTMLElement).closest('[data-user-id]')?.getAttribute('data-user-id');
      
      if (hobby && userId) {
        handleDropOnNode(userId, hobby);
      }
    };

    document.addEventListener('drop', handleDrop);
    return () => document.removeEventListener('drop', handleDrop);
  }, [handleDropOnNode]);

  return (
    <div className="w-80 bg-white shadow-lg h-full flex flex-col">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold text-gray-800">Hobbies</h2>
        
        {/* Add New Hobby */}
        <div className="flex gap-2 mt-3">
          <input
            type="text"
            value={newHobby}
            onChange={(e) => setNewHobby(e.target.value)}
            placeholder="Add new hobby..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleAddHobby}
            className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search hobbies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Hobbies List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-2">
          {filteredHobbies.map((hobby) => (
            <div
              key={hobby}
              draggable
              onDragStart={(e) => handleDragStart(e, hobby)}
              className="bg-gray-100 border border-gray-300 rounded-lg p-3 text-sm cursor-move hover:bg-gray-200 transition-colors group relative"
            >
              {hobby}
              <button
                onClick={() => {/* Implement hobby deletion */}}
                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
        
        {filteredHobbies.length === 0 && (
          <div className="text-center text-gray-500 mt-8">
            No hobbies found
          </div>
        )}
      </div>
    </div>
  );
};

export default HobbySidebar;