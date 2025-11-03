const express = require('express');
const router = express.Router({mergeParams: true});
const wrapAsync = require('../utility/wrapAsync');
const { isloggedin, isOwner, validateListing } = require('../middleware');
const {index, show, createListing, newForm, editForm, updateListing, deleteListing} = require('../controllers/listings');
const multer = require('multer');
const { cloudinary } = require('../cloudConfig.js');
const fs = require('fs');

// Local temporary storage
const upload = multer({ dest: 'temp/' });


router.get('/', wrapAsync(index));

router.get('/new', isloggedin, newForm);

router.get('/:id', wrapAsync(show));

router.post('/', isloggedin, upload.single('listing[image][url]'), validateListing, wrapAsync(async (req, res) => {
    if (req.file) {
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "wanderlust_Dev"
        });
        
        req.body.listing.image = {
            url: result.secure_url,
            filename: result.public_id
        };
        
        fs.unlinkSync(req.file.path);
    }
    
    await createListing(req, res);
}));
router.get('/:id/edit', isloggedin, isOwner, wrapAsync(editForm));

router.put(
  '/:id',
  isloggedin,
  isOwner,
  upload.fields([{ name: "listing[image][url]" }]),  // multer handle karega
  validateListing,
  wrapAsync(updateListing)
);


router.delete('/:id', isloggedin, isOwner, wrapAsync(deleteListing));

module.exports = router;