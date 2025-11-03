const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const initData = require("./data.js");


main()
.then(() =>{console.log("connected  to mongodb")})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}

const init = async () => {
    await Listing.deleteMany({});
     initData.data =initData.data.map((obj) => ({...obj, owner: '68a45cffa0adad0201877608'}))
    await Listing.insertMany(initData.data);
    console.log("initialized database");
}

init ();
