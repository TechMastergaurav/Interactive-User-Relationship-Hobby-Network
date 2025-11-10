import express from "express";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  linkUsers,
  unlinkUsers,
  getGraphData
} from "../controllers/userController";

const router = express.Router();

router.get("/", getUsers);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);
router.post("/:id/link", linkUsers);
router.delete("/:id/unlink", unlinkUsers);
router.get("/graph/data", getGraphData); 

export default router;
