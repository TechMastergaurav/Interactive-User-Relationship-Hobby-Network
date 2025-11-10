import React, { useCallback, useEffect, useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type Connection,
  addEdge,
} from 'reactflow';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { fetchGraphData, updateNodePosition } from '../../store/slices/graphSlice';
import { linkUsers } from '../../store/slices/usersSlice';
import { nodeTypes } from './CustomNodes';
import toast from 'react-hot-toast';
import 'reactflow/dist/style.css';

const NetworkGraph: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data: graphData, loading } = useSelector((state: RootState) => state.graph);
  
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Memoize the nodeTypes to prevent recreation
  const memoizedNodeTypes = useMemo(() => nodeTypes, []);

  useEffect(() => {
    dispatch(fetchGraphData());
  }, [dispatch]);

  useEffect(() => {
    if (graphData.nodes.length > 0) {
      setNodes(graphData.nodes as Node[]);
      setEdges(graphData.edges as Edge[]);
    }
  }, [graphData, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      if (params.source && params.target) {
        dispatch(linkUsers({ userId: params.source, friendId: params.target }))
          .unwrap()
          .then(() => {
            toast.success('Users linked successfully!');
            setEdges((eds) => addEdge({ ...params, type: 'smoothstep' }, eds));
          })
          .catch((error) => {
            toast.error(error.message || 'Failed to link users');
          });
      }
    },
    [dispatch, setEdges]
  );

  const onNodeDragStop = useCallback(
    (event: React.MouseEvent, node: Node) => {
      dispatch(updateNodePosition({ nodeId: node.id, position: node.position }));
    },
    [dispatch]
  );

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStop={onNodeDragStop}
        nodeTypes={memoizedNodeTypes}
        fitView
        className="bg-gray-50"
      >
        <Background />
        <Controls />
        <MiniMap 
          nodeColor={(node) => node.type === 'highScoreNode' ? '#F59E0B' : '#3B82F6'}
          maskColor="rgba(255, 255, 255, 0.1)"
        />
      </ReactFlow>
    </div>
  );
};

export default NetworkGraph;