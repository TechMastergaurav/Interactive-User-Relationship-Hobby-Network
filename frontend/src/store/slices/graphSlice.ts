import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { GraphData } from '../../types';
import { usersAPI } from '../../services/api';

interface GraphState {
  data: GraphData;
  loading: boolean;
  error: string | null;
}

const initialState: GraphState = {
  data: { nodes: [], edges: [] },
  loading: false,
  error: null,
};

export const fetchGraphData = createAsyncThunk('graph/fetchGraphData', async () => {
  const response = await usersAPI.getGraphData();
  return response.data;
});

const graphSlice = createSlice({
  name: 'graph',
  initialState,
  reducers: {
    updateNodePosition: (state, action) => {
      const { nodeId, position } = action.payload;
      const node = state.data.nodes.find(n => n.id === nodeId);
      if (node) {
        node.position = position;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGraphData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchGraphData.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchGraphData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch graph data';
      });
  },
});

export const { updateNodePosition } = graphSlice.actions;
export default graphSlice.reducer;