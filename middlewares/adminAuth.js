function adminauth(req, res, next){ //sempre usar next no final do middleware
    if(req.session.user != undefined){
    next();
    }else{
        res.redirect("/login")
    }
}

module.exports = adminauth;