if(process.env.NODE_ENV != "production"){
    require('dotenv').config()
}
const express = require("express")
const app = express();
const mongoose = require("mongoose");
const port = 3300;
const engine = require('ejs-mate');
const path = require("path");
const methodOverride = require('method-override');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');
const passport = require('passport');
const localStrategy = require('passport-local');    
const User = require('./models/user.js');

const reviews = require('./routes/reviews.js');
const listings = require('./routes/listing.js');
const user = require('./routes/user.js');

const dbUrl= process.env.ATLAS_DB_URL;

app.set("views" , path.join(__dirname,"views"))
app.set("view engine" , "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.engine("ejs",engine);
app.use(express.static(path.join(__dirname,"/public")))

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET
    },
    touchAfter: 24 * 60 * 60
})

const sessionOptions ={
    store: store,
    secret: process.env.SECRET ,
    resave: false,
    saveUninitialized: true,
    cookie:{
        maxAge : 1000 * 60 * 60 * 24 * 7 
    }
}

store.on("error", ()=>{
    console.log("ERROR in MONGOSTORE",err);
});

async function main() {
  await mongoose.connect(dbUrl);
}

app.use(session(sessionOptions));
main()
.then(() =>{console.log("connected  to mongodb")})
.catch(err => console.log(err));

app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next) =>{
       res.locals.success = req.flash("success");
       res.locals.error = req.flash("error");
       res.locals.currentUser = req.user;
       next();
});

// 👇 YAHAN ADD KARO - Routes se pehle
app.get("/", (req, res) => {
    res.redirect("/listings");
});

// Routes
app.use('/listings', listings);
app.use('/listings/:id/reviews',reviews);
app.use('/', user);

// 👇 Ab error handlers
app.use((req,res)=>{
    res.status(404).render('error.ejs', { message: "Page Not Found" });
});

app.use((err,req,res,next) =>{
    let {statusCode = 500 ,message= "something went wrong"} = err;
    res.status(statusCode).render('error.ejs',{message});
});

app.listen(port, () =>{
    console.log(`server is running on port ${port}`);
})