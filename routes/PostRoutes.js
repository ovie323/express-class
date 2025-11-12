import e from "express";
import { ForOnePost, forPost, updateOnePost } from "../Controllers/PostController.js";
import authorize from "../middlewares/authorize.js";
import upload from "../middlewares/Upload.js";
const router = e.Router(); 

router.post('/',authorize(["admin",'user']),upload.single('image'), forPost) 

router.get('/:id',ForOnePost)

router.put('/update/:postId', updateOnePost)

export default router;