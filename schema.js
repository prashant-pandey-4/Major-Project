const Joi = require('joi');

const listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().min(0).required(),
    image: Joi.alternatives().try(
      Joi.object({
        url: Joi.string().allow('', null),
        filename: Joi.string().allow('', null).optional()
      }),
      Joi.string().allow('', null),
      Joi.allow(null)
    ).optional(),
    location: Joi.string().required(),
    country: Joi.string().required()
  }).required()
}).unknown(true);

const reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().min(1).max(5).required(),
    comment: Joi.string().required()
  }).required()
});

module.exports = { listingSchema, reviewSchema };