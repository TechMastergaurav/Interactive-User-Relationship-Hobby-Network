
export interface User {
  _id: string;
  username: string;
  age: number;
  hobbies: string[];
  friends: string[];
  popularityScore: number;
  createdAt: string;
}

export interface NodeData {
  label: string;
  age: number;
  hobbies: string[];
  popularityScore: number;
}

export interface GraphData {
  nodes: Node[];
  edges: Edge[];
}

export interface Node {
  id: string;
  type: 'highScoreNode' | 'lowScoreNode';
  position: { x: number; y: number };
  data: NodeData;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  type: string;
}

export interface CreateUserData {
  username: string;
  age: number;
  hobbies: string[];
}

export interface LinkUsersData {
  friendId: string;
}