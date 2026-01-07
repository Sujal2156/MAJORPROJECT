const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");

// Ye line add karo check karne ke liye
// console.log(passportLocalMongoose);

const userSchema = new Schema({
    email :{
        type :String,
        required :true,
    },
});

// .default add karna zaruri hai
userSchema.plugin(passportLocalMongoose.default);

module.exports =mongoose.model("User" , userSchema);