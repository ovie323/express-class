import User from "../Models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer"

let forSignup = async (req,res)=>{
    try {
        let { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).send('All fields are required');
        }

        let hashedPassword = await bcrypt.hash(password, 10);

        let oldUser = await User.findOne({email})

        if (oldUser) {
            return res.status(409).send('User already exists. Please login');
        }

        let newPerson = await User.create({
            fullName,
            email,
            password : hashedPassword
        })

        res.status(201).json({message: "User created successfully"});
    // Assignment - Read on status codes. 
    // 2. Create for Post. Title, snipet and content


    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 4500,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
      connectionTimeout: 60000,
    });

    const welcomeMail = `
        <div>
            <h1>Welcome to Chef's Page</h1>
            <p>
                Lorem ipsum dolor sit amet consectetur adipisicing elit. Minus et a aperiam repellat tenetur dolor quidem saepe nisi molestias quibusdam omnis quisquam praesentium ratione, corrupti eius illum est incidunt rerum?
            </p>
        <div>`
    ;

    try {
      await transporter.sendMail({
        from: `"Chef Code" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "🚨 Welcome Email",
        html: welcomeMail,
      });
      console.log("Welcome email sent successfully");
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }


    } catch (error) {
        console.log(error);
        res.status(500).send('Server Error');
    }
}

let forLogin = async (req,res)=>{
    try {
        let { email, password } = req.body;
        console.log(req.body)

        if (!email || !password) {
            return res.status(400).send('All fields are required');
        }

        let existingUser = await User.findOne({email})

        if (!existingUser) {
            return res.status(404).json({message: 'User not found. Please signup'});
        }

        let passwordMatch = await bcrypt.compare(password, existingUser.password);

        if(!passwordMatch){
            return res.status(400).json({message:"Incorrect Password"})
        }

        let token = jwt.sign({id: existingUser._id, role: existingUser.role}, process.env.SECRET_KEY, {expiresIn:'1h'})

        res.cookie("token",token,{
            httponly:true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            expires: new Date(Date.now() + 3600000), //1 hour

        });

        res.status(200).json({message: "Login Successful"});
        
    } catch (error) {
        console.log(error)
        res.status(500).json({message: 'Server Error'});
    }
}


let deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const deletedUser = await User.findByIdAndDelete(userId);

        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ message: "User deleted successfully", deletedUser });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

let allUser = async(req,res)=>{
    try {
        let users = await User.find();
        
        if(users.length === 0){
            return res.status(404).json({message:"No users found"});
        }

        res.status(200).json({users});

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
}



export {
    forSignup,
    forLogin,
    deleteUser,
    allUser
}