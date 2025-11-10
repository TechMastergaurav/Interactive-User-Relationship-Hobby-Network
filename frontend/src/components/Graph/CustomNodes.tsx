import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps} from 'reactflow'
import { motion } from 'framer-motion';
import { User, Star, Users } from 'lucide-react';

interface CustomNodeData {
  label: string;
  age: number;
  hobbies: string[];
  popularityScore: number;
}

export const HighScoreNode: React.FC<NodeProps<CustomNodeData>> = ({ data }) => {
  const size = Math.min(120 + data.popularityScore * 10, 200);
  
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className="relative"
      style={{ width: size, height: size }}
    >
      <Handle type="target" position={Position.Top} />
      <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full shadow-lg border-2 border-yellow-600 flex flex-col items-center justify-center p-4">
        <User className="w-6 h-6 text-white mb-1" />
        <span className="text-white font-bold text-sm text-center">{data.label}</span>
        <span className="text-white text-xs">Age: {data.age}</span>
        <div className="flex items-center mt-1">
          <Star className="w-3 h-3 text-white mr-1" />
          <span className="text-white text-xs font-bold">{data.popularityScore.toFixed(1)}</span>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </motion.div>
  );
};

export const LowScoreNode: React.FC<NodeProps<CustomNodeData>> = ({ data }) => {
  const size = Math.max(80, 80 + data.popularityScore * 8);
  
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className="relative"
      style={{ width: size, height: size }}
    >
      <Handle type="target" position={Position.Top} />
      <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 rounded-full shadow-lg border-2 border-blue-600 flex flex-col items-center justify-center p-3">
        <Users className="w-5 h-5 text-white mb-1" />
        <span className="text-white font-semibold text-xs text-center">{data.label}</span>
        <span className="text-white text-xs">Age: {data.age}</span>
        <span className="text-white text-xs font-bold mt-1">{data.popularityScore.toFixed(1)}</span>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </motion.div>
  );
};

export const nodeTypes = {
  highScoreNode: HighScoreNode,
  lowScoreNode: LowScoreNode,
};