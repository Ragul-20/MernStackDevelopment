const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        minlength: [3,"Name must contain atleast 3 char"]
    },
    email:{
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        unique:true
    },
    password: {
        type: String,
        required:true,
        minlength: [8,"Password must atleast 8 char"]
    },
    age: {
        type: Number,
        required:true,
        min:18
    },
    role:{
        type: String,
        default: "user"
    },
    profilePhotoKey:{
        type:String,
        default:null
    }
})

module.exports = mongoose.model("User", userSchema);