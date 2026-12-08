const mongoose = require("mongoose");
const { string, number } = require("zod");
const { required } = require("zod/v4-mini");

const userSchema = new mongoose.Schema({
    name:{
        type:String, required:true , trim:true, minlength:[3,"Name should me less than 3 characters "]
    },
    email:{
        type:String, required:true, trim:true ,lowercase:true
    },
    password:{
        type:String, required:true, minlength:[8,"length of password must be gt than 8 "],trim:true
    },
    age:{
        type:Number, required:true 
    },
    role:{
        type:String,
        default:"user"
    },
    profilePhotoKey:{
        type:String,
        default:null
    }
})  
 

module.exports = mongoose.model("User", userSchema);