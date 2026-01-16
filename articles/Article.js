const Sequelize = require("sequelize");
const connection = require('../database/database');
const Category = require("../categories/Category");

const Article = connection.define('articles', {
    title: {
        type: Sequelize.STRING,
        allowNull: false
    },
    slug: {
        type: Sequelize.STRING,
        allowNull: false
    },
    body: {
        type: Sequelize.TEXT,
        allowNull: false
    },
    categoryId: {              // <-- ADICIONAR ISSO
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
            model: Category,   // referencia o model Category
            key: 'id'
        }
    }
});

Category.hasMany(Article);
Article.belongsTo(Category);

module.exports = Article;  