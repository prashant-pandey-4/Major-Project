const Listing = require('../models/listing');
const fs = require("fs");
const { cloudinary } = require("../cloudConfig");


module.exports.index = async (req, res) => {
    const newlist = await Listing.find();
    res.render("listings/index.ejs", {newlist});
};


module.exports.show = async (req, res) => {
    const id = req.params.id;
    const lists = await Listing.findById(id)
        .populate({
            path: 'reviews', 
            populate: {path: 'author'}
        })
        .populate('owner');
    
    if (!lists) {
        req.flash("error", "Listing you are looking for does not exist");
        return res.redirect("/listings");
    }
    
    res.render("listings/show.ejs", {lists});
}


module.exports.newForm = (req, res) => {
    res.render("listings/new.ejs");
}


module.exports.createListing = async (req, res, next) => {
   

    const newList = new Listing(req.body.listing);
    newList.owner = req.user._id;
    await newList.save();
    req.flash("success", "New listing added");
    res.redirect("/listings");
}


module.exports.editForm = async (req, res) => {
    const id = req.params.id;
    const lists = await Listing.findById(id);
    
    if (!lists) {
        req.flash("error", "Listing you are looking for does not exist");
        return res.redirect("/listings");
    }
    
    res.render("listings/edit.ejs", {lists});
}


module.exports.updateListing = async (req, res) => {
    const id = req.params.id;

    if (!req.body.listing) {
        req.body.listing = {};
    }

    
    if (req.files && req.files["listing[image][url]"]) {
        try {
            const file = req.files["listing[image][url]"][0];

            const result = await cloudinary.uploader.upload(file.path, {
                folder: "wanderlust_Dev"
            });

            req.body.listing.image = {
                url: result.secure_url,
                filename: result.public_id
            };

            fs.unlinkSync(file.path);
        } catch (err) {
            console.error("Cloudinary upload error:", err);
            req.flash("error", "Image upload failed");
            return res.redirect(`/listings/${id}`);
        }
    }

    await Listing.findByIdAndUpdate(id, req.body.listing, { new: true });

    req.flash("success", "Listing updated");
    res.redirect(`/listings/${id}`);
};


module.exports.deleteListing = async (req, res) => {
    const id = req.params.id;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted");
    res.redirect("/listings");
}