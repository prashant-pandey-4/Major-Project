const express = require('express');
const router = express.Router({ mergeParams: true });
const wrapAsync = require('../utility/wrapAsync');
const { createReview, deleteReview } = require('../controllers/review.js');

const { validateReview } = require('../middleware');
const { isloggedin, isAuthor } = require('../middleware');




// reviews routes
router.post('/',isloggedin,validateReview,wrapAsync (createReview));

router .delete('/:reviewId',isloggedin,isAuthor,wrapAsync(deleteReview));
module.exports = router;