const ratelimit=require("express-rate-limit");
const limiter=ratelimit({
    windowMs: 1*60*1000,
    limit:5,
    message:{
        succeess:false,
        message:"To many requests try after sometimes"
    },
    standardHeaders:"draft-8",
    legacyHeaders:false
})
module.exports=limiter;