// const express = require("express");
// const app = express();
// const mongoose = require("mongoose");
// const jwt = require("jsonwebtoken");
// const multer = require("multer");
// const path = require("path");
// const cors = require("cors");
// const port = process.env.PORT || 4000;

// app.use(express.json());
// app.use(cors());

// // Database Connection With MongoDB
// mongoose.connect("mongodb+srv://gurukrupajewellery:gkj12345678@cluster0.80n6o.mongodb.net/e-commerce");



// //Image Storage Engine 
// const storage = multer.diskStorage({
//     destination: './upload/images',
//     filename: (req, file, cb) => {
//       return cb(null, `${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`)
//     }
//   })
//   const upload = multer({ storage: storage })
//   app.use('/images',express.static('upload/images'))
//   app.post("/upload", upload.single('product'), (req, res) => {
//     res.json({
//       success: 1,
//       image_url: `http://localhost:${port}/images/${req.file.filename}`
//     })
//   })

//   // Schema for creating Product  
// const Product = mongoose.model("Product", {
//     id: { type: Number, required: true },
//     name: { type: String, required: true },
//     description: { type: String, required: true },
//     image: { type: String, required: true },
//     category: { type: String, required: true },
//     new_price: { type: Number },
//     old_price: { type: Number },
//     date: { type: Date, default: Date.now },
//     avilable: { type: Boolean, default: true },
//   });


// // Create an endpoint for adding products using admin panel
// app.post("/addproduct", async (req, res) => {
//     let products = await Product.find({});
//     let id;
//     if (products.length > 0) {
//       let last_product_array = products.slice(-1);
//       let last_product = last_product_array[0];
//       id = last_product.id + 1;
//     }
//     else { id = 1; }
//     const product = new Product({
//       id: id,
//       name: req.body.name,
//       description: req.body.description,
//       image: req.body.image,
//       category: req.body.category,
//       new_price: req.body.new_price,
//       old_price: req.body.old_price,
//     });
//     await product.save();
//     console.log("Saved");
//     res.json({ success: true, name: req.body.name })
//   });


//   // Create an endpoint for removing products using admin panel
// app.post("/removeproduct", async (req, res) => {
//   await Product.findOneAndDelete({ id: req.body.id });
//   console.log("Removed");
//   res.json({ success: true, name: req.body.name })
// });


// app.listen(port, (error) => {
//   if (!error) {
//       console.log("Server Running on port " + port);
//   }
//   else {
//       console.log("Error : "+ error);
//   }
// });


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const cors = require("cors");

const port = process.env.PORT || 4000;

app.use(express.json());
app.use(cors());

// Database Connection With MongoDB
mongoose.connect("mongodb+srv://GuruKrupaJewellery:GKJ%4012345678@cluster0.rphsi.mongodb.net/E-commerce");

// Start Express Server
app.listen(port, (error) => {
    if (!error) {
        console.log("Server Running on port " + port);
    } else {
        console.log("Error : " + error);
    }
});

// Image Storage Engine
const storage = multer.diskStorage({
    destination: './upload/images',
    filename: (req, file, cb) => {
        return cb(null, `${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage: storage });
app.use('/images', express.static('upload/images'));
app.post("/upload", upload.single('product'), (req, res) => {
    res.json({
        success: 1,
        image_url: `http://localhost:${port}/images/${req.file.filename}`
    });
});

// Schema for creating Product
const Product = mongoose.model("Product", {
    id: { type: Number, required: true },
    name: { type: String, required: true },
    description: { type: String, default: "No description provided" },
    image: { type: String, required: true },
    category: { type: String, required: true },
    new_price: { type: Number },
    old_price: { type: Number },
    date: { type: Date, default: Date.now },
    avilable: { type: Boolean, default: true },
});

// Create an endpoint for adding products using admin panel
app.post("/addproduct", async (req, res) => {
    let products = await Product.find({});
    let id;
    if (products.length > 0) {
        let last_product_array = products.slice(-1);
        let last_product = last_product_array[0];
        id = last_product.id + 1;
    } else {
        id = 1;
    }
    const product = new Product({
        id: id,
        name: req.body.name,
        description: req.body.description,
        image: req.body.image,
        category: req.body.category,
        new_price: req.body.new_price,
        old_price: req.body.old_price,
    });
    await product.save();
    console.log("Saved");
    res.json({ success: true, name: req.body.name });
});

// Create an endpoint for removing products using admin panel
app.post("/removeproduct", async (req, res) => {
    await Product.findOneAndDelete({ id: req.body.id });
    console.log("Removed");
    res.json({ success: true, name: req.body.name });
});

// Schema for creating user model
const Users = mongoose.model("Users", {
    name: { type: String },
    email: { type: String, unique: true },
    password: { type: String },
    cartData: { type: Object },
    date: { type: Date, default: Date.now },
});


//Create an endpoint at ip/auth for regestring the user & sending auth-token
app.post('/signup', async (req, res) => {
    let check = await Users.findOne({ email: req.body.email });
    if (check) {
        return res.status(400).json({ success: false, errors: "existing user found with this email" });
    }
    let cart = {};
    for (let i = 0; i < 300; i++) {
        cart[i] = 0;
    }
    const user = new Users({
        name: req.body.username,
        email: req.body.email,
        password: req.body.password,
        cartData: cart,
    });
    await user.save();
    const data = {
        user: {
            id: user.id
        }
    }

    const token = jwt.sign(data, 'secret_ecom');
    res.json({ success: true, token })
})


// Create an endpoint at ip/login for login the user and giving auth-token
app.post('/login', async (req, res) => {
    let user = await Users.findOne({ email: req.body.email });
    if (user) {
        const passCompare = req.body.password === user.password;
        if (passCompare) {
            const data = {
                user: {
                    id: user.id
                }
            }
            const token = jwt.sign(data, 'secret_ecom');
            res.json({ success: true, token });
        }
        else {
            res.json({ success: false, errors: "please try with correct password" });
        }
    }
    else {
        res.json({ success: false, errors: "please try with correct email" });
    }
})

// endpoint for getting all products data
app.get("/allproducts", async (req, res) => {
    let products = await Product.find({});
    console.log("All Products");
    res.send(products);
});


// endpoint for getting womens products data
app.get("/popularinwomen", async (req, res) => {
    let products = await Product.find({ category: "women" });
    let popular_in_women = products.splice(0, 4);
    console.log("Popular In Women");
    res.send(popular_in_women);
});

// endpoint for getting mens products data
app.get("/popularinmen", async (req, res) => {
    let products = await Product.find({ category: "men" });
    let popular_in_men = products.splice(0, 4);
    console.log("Popular In men");
    res.send(popular_in_men);
});


// MiddleWare to fetch user from token
const fetchuser = async (req, res, next) => {
    const token = req.header("auth-token");
    if (!token) {
        res.status(401).send({ errors: "Please authenticate using a valid token" });
    }
    else {
        try {
            const data = jwt.verify(token, "secret_ecom");
            req.user = data.user;
            next();
        } catch (error) {
            res.status(401).send({ errors: "Please authenticate using a valid token" });
        }
    }
};


// Create an endpoint for saving the product in cart
app.post('/addtocart',fetchuser,async (req, res) => {
    console.log("added", req.body.itemId);
    let userData = await Users.findOne({ _id: req.user.id });
    userData.cartData[req.body.itemId] += 1;
    await Users.findOneAndUpdate({ _id: req.user.id }, { cartData: userData.cartData });
    res.send("Added")
})

// Route for Images folder
app.use('/images', express.static('upload/images'));

// Create an endpoint for removing the product in cart
app.post('/removefromcart', fetchuser, async (req, res) => {
    console.log("removed", req.body.itemId);
    let userData = await Users.findOne({ _id: req.user.id });
    if (userData.cartData[req.body.itemId] > 0) {
      userData.cartData[req.body.itemId] -= 1;
    }
    await Users.findOneAndUpdate({ _id: req.user.id }, { cartData: userData.cartData });
    res.send("Removed");
  })
  

  // Create an endpoint for getting cartdata of user
app.post('/getcart', fetchuser, async (req, res) => {
    console.log("Get Cart");
    let userData = await Users.findOne({ _id: req.user.id });
    res.json(userData.cartData);
  
  })

