import { configureStore } from '@reduxjs/toolkit';
import usersReducer from './slices/usersSlice';
import graphReducer from './slices/graphSlice';

export const store = configureStore({
  reducer: {
    users: usersReducer,
    graph: graphReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;