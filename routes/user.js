const express = require("express");
const router = express.Router();
const passport = require("passport");
const wrapAsync = require("../utility/wrapAsync");
const { savedUrl } = require("../middleware");
const users = require("../controllers/users");

// Signup
router.get("/signup", users.renderSignupForm);
router.post("/signup", wrapAsync(users.signup));

// Login
router.get("/login", users.renderLoginForm);
router.post("/login", savedUrl, passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
}), users.login);

// Logout
router.get("/logout", users.logout);

module.exports = router;
