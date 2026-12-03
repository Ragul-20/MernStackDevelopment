const { success } = require("zod");

const errormiddleware=(err,res,req,next)=>{
    const statuscode=err.statuscode|| 500;

    res.status(statuscode).json({
        success:false,
        message:err.message || "INTERNAL SERVER ERROR "
    })
}



module.exports=errormiddleware