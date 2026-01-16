const express = require("express");
const router = express.Router(); // funciona da mesma forma que o app.get, mas ele consegue transitar entre arquivos
const Category = require("../categories/Category");
const Article = require("./Article");
const slugify = require("slugify");
const adminauth = require('../middlewares/adminAuth')
router.get("/admin/articles", adminauth, (req, res) => {
    Article.findAll({
        include:[{model: Category}] 
    }).then(articles => {
        res.render("admin/articles/index", {articles: articles})
    });
});

router.get('/admin/articles/new', (req, res) => {
    Category.findAll().then(categories => {
        res.render('admin/articles/new', {categories: categories})
    });
});

router.get("/admin/articles/edit/:id", (req, res) => {
    let id = req.params.id;
    Article.findByPk(id).then(article => {
        if(article != undefined){
            Category.findAll().then(categories => {
                res.render("../views/admin/articles/edit.ejs", {categories: categories, article: article})
            });
        } else {
            res.redirect("/admin/articles")
        }
    }).catch(error => {
        res.redirect("/admin/articles"); 
    });
}); 


router.post("/articles/save", (req, res) => {
    let title = req.body.title;
    let body = req.body.body; 
    let category = req.body.category;

    Article.create({
        title: title,
        slug: slugify(title),
        body: body,
        categoryId: category
    }).then(() => {
        res.redirect("/admin/articles");
    });
});

router.post("/admin/articles/delete", (req,res) => {
    var id = req.body.id;
    if (id != undefined){
        if (!isNaN(id)){
            Article.destroy({
                where: { id:id }
            }).then(() => {
                res.redirect("/admin/articles");
            });
        } else {
            res.redirect("/admin/articles");
        }
    } else {
        res.redirect("/admin/articles");
    }
});

router.post('/articles/update', (req, res) => {
    let id = req.body.id;
    let title = req.body.title;
    let body = req.body.body;
    let category = req.body.category;

    Article.update({
        title: title, 
        body: body,  
        categoryId: category, 
        slug: slugify(title)
    }, {
        where: { id:id }
    }).then(() => {
        res.redirect("/admin/articles");
    });
});

router.get("/articles/page/:num", (req, res) => {
    let page = req.params.num;
    let offset = 0;

    if(isNaN(page) || page == 1){
        offset = 0;
    } else {
        offset = parseInt(page) * 2;
    }

    Article.findAndCountAll({
        limit: 2,
        offset: offset,
        order: [
            ['id', 'DESC']
        ]
    }).then( articles => {
        
        let previous;
        if( offset - 2 < 0 ) {
            previous =  false;
        } else {
            previous = true
        };

        let next;
        if(offset + 2 >= articles.count){
            next = false;
        } else {
            next = true;
        };

        let result = {
            page: parseInt(page),
            previous: previous,
            next: next,
            articles: articles 
        }
        Category.findAll().then(categories => {
            res.render("admin/articles/page", {result: result, categories: categories})
        });

    });
});

module.exports = router;
