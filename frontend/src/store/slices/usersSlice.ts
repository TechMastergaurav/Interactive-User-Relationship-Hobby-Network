import { createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { User, CreateUserData } from '../../types';
import { usersAPI } from '../../services/api';

interface UsersState {
  users: User[];
  loading: boolean;
  error: string | null;
}

const initialState: UsersState = {
  users: [],
  loading: false,
  error: null,
};

export const fetchUsers = createAsyncThunk('users/fetchUsers', async () => {
  const response = await usersAPI.getUsers();
  return response.data;
});

export const createUser = createAsyncThunk('users/createUser', async (userData: CreateUserData) => {
  const response = await usersAPI.createUser(userData);
  return response.data;
});

export const updateUser = createAsyncThunk('users/updateUser', 
  async ({ id, userData }: { id: string; userData: Partial<User> }) => {
    const response = await usersAPI.updateUser(id, userData);
    return response.data;
});

export const deleteUser = createAsyncThunk('users/deleteUser', async (id: string) => {
  await usersAPI.deleteUser(id);
  return id;
});

export const linkUsers = createAsyncThunk('users/linkUsers', 
  async ({ userId, friendId }: { userId: string; friendId: string }) => {
    const response = await usersAPI.linkUsers(userId, friendId);
    return response.data.users;
});

export const unlinkUsers = createAsyncThunk('users/unlinkUsers',
  async ({ userId, friendId }: { userId: string; friendId: string }) => {
    const response = await usersAPI.unlinkUsers(userId, friendId);
    return response.data.users;
});

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUsers.fulfilled, (state, action: PayloadAction<User[]>) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch users';
      })
      .addCase(createUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.users.push(action.payload);
      })
      .addCase(updateUser.fulfilled, (state, action: PayloadAction<User>) => {
        const index = state.users.findIndex(user => user._id === action.payload._id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
      })
      .addCase(deleteUser.fulfilled, (state, action: PayloadAction<string>) => {
        state.users = state.users.filter(user => user._id !== action.payload);
      })
      .addCase(linkUsers.fulfilled, (state, action: PayloadAction<User[]>) => {
        action.payload.forEach(updatedUser => {
          const index = state.users.findIndex(user => user._id === updatedUser._id);
          if (index !== -1) {
            state.users[index] = updatedUser;
          }
        });
      })
      .addCase(unlinkUsers.fulfilled, (state, action: PayloadAction<User[]>) => {
        action.payload.forEach(updatedUser => {
          const index = state.users.findIndex(user => user._id === updatedUser._id);
          if (index !== -1) {
            state.users[index] = updatedUser;
          }
        });
      });
  },
});

export const { clearError } = usersSlice.actions;
export default usersSlice.reducer;