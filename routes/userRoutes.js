import e from "express";
import { allUser, deleteUser, forLogin, forSignup, forgotpassword } from "../Controllers/userController.js";
import authorize from "../middlewares/authorize.js";
const router = e.Router(); 

router.post('/',forSignup) 

router.post('/login',forLogin) 

router.delete('/:id',authorize(['admin']) ,deleteUser) 

router.get('/allusers', authorize(['admin']), allUser);

router.post('/forgot-password', forgotpassword);  


export default router;