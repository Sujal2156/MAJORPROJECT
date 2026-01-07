const Listing = require("../models/listing");
const axios = require('axios');

module.exports.index = async(req,res)=>{
  const allListings= await Listing.find({});
  res.render("listings/index.ejs",{ allListings });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        res.redirect("/listings");
    }
    res.render("listings/show.ejs", {listing});
 };

module.exports.createListing = async (req, res, next) => {
    
// 👇 Isme humne 'User-Agent' add kiya hai
let response = await axios.get(`https://nominatim.openstreetmap.org/search?q=${req.body.listing.location}&format=json&limit=1`, {
    headers: {
        'User-Agent': 'Wanderlust-Student-Project-v1.0' // Yahan kuch bhi unique naam likh sakte ho
    }
});    
    // Agar location galat hai aur coordinates nahi mile
    let lat = 0, lon = 0;
    if(response.data.length > 0) {
        lat = response.data[0].lat;
        lon = response.data[0].lon;
    }


    let url = req.file.path;
    let filename = req.file.filename;
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    await newListing.save();

    // Coordinates ko GeoJSON format me save karna (Mongo DB standard)
    newListing.geometry = { 
        type: 'Point', 
        coordinates: [lon, lat] // Dhyan dena: Mongo me [Longitude, Latitude] hota hai
    };

    let savedListing = await newListing.save();
    console.log(savedListing); // Check karne ke liye`
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
}

module.exports.renderEditForm = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        res.redirect("/listings");
    }
    
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl });
}

module.exports.updateListing = async (req, res) => {
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});

    if(typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
}

module.exports.destroyListing = async (req, res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
}