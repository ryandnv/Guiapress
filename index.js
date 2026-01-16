const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const connection = require('./database/database')
const categoriesController = require('./categories/Categories.Controller')
const articlesController = require('./articles/ArticlesController')
const userController = require("./user/UserController")
const session = require("express-session")
app.set('view engine', 'ejs');

app.use(session({
    secret: "admin", cookie: {maxAge: 30000}  //inserir algo para autenticar sessoes
}))

app.use(express.static('public'));

const Category = require('./categories/Category')
const Article = require('./articles/Article');
const router = require('./articles/ArticlesController');
const User = require('./user/User')
const { where, Error } = require('sequelize');


app.use(bodyParser.urlencoded({extended: false}));
app.use(bodyParser.json());

connection
    .authenticate()
    .then(() => {3
        console.log('Logado!')
    }).catch((error) => {
        console.log(error);
    });

app.use("/",categoriesController);
app.use("/",articlesController);
app.use("/",userController);

app.get("/session", (req, res) => {   //sera global

})

app.get("/leitura", (req, res) => {

})

app.get('/:slug', (req, res) => {
    let slug = req.params.slug;
    Article.findOne({
    where: {
        slug: slug
    }
}).then(article => {
    if(article != undefined) {

        Category.findAll().then(categories => {
            res.render("article", {article: article, categories: categories});
        })      
    } else {
        res.redirect("/")
    }
}).catch(err => {
    res.redirect("/")
    });
});

app.get("/category/:slug", (req, res) => {
    let slug = req.params.slug;
    Category.findOne({
        where: {
            slug:slug
        }, 
        include: [{model: Article}]
    }).then(category => {
        if( category != undefined){
            Category.findAll().then(categories => {
               res.render("index", {articles: category.articles, categories:categories}) 
            })
        } else {
            res.redirect('/')
        }
    }).catch(err => {
    res.redirect("/")
    });
});

app.get('/', (req, res) => {
    Article.findAll({
        order: [
            ['id', 'DESC']
        ],
        limit: 4,
    }).then(articles => {

        Category.findAll().then( categories => {
           res.render('index', {articles: articles, categories: categories});
        });
    })
});



app.listen(8080, () => {
    console.log("On-line")
})