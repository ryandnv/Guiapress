const express = require("express");
const router = express.Router();
const User = require("./User");
const bcrypt = require("bcryptjs");

// Lista de usuários (admin)
router.get("/admin/users", (req, res) => {
    User.findAll().then(users => {
        res.render("admin/users/index.ejs", { users: users });
    });
});

// Formulário de criação de usuário
router.get("/admin/users/create", (req, res) => {
    res.render("admin/users/create.ejs");
});

// Salvar novo usuário
router.post("/users/save", (req, res) => {
    let nick = req.body.nick;
    let password = req.body.password;
    let email = req.body.email;

    // Gera o hash antes de criar o usuário
    let salt = bcrypt.genSaltSync(10);
    let hash = bcrypt.hashSync(password, salt);

    User.findOne({ where: { email: email } }).then(user => {
        if (user == undefined) {
            User.create({
                nick: nick,
                password: hash,
                email: email
            }).then(() => {
                res.redirect("/login");
            });
        } else {
            // E-mail já existe
            res.redirect("/admin/users/create");
        }
    }).catch(err => {
        console.error(err);
        res.redirect("/admin/users/create");
    });
});

// Página de login
router.get("/login", (req, res) => {
    res.render("admin/users/login");
});

// Autenticação de login
router.post("/authenticate", (req, res) => {
    let email = req.body.email;
    let password = req.body.password;

    User.findOne({ where: { email: email } }).then(user => {
        if (user != undefined) {
            // Verifica se a senha está correta
            let correct = bcrypt.compareSync(password, user.password);

            if (correct) {
                req.session.user = {
                    id: user.id,
                    email: user.email
                };
                res.redirect("/admin/users"); // login bem-sucedido
            } else {
                res.redirect("/login"); // senha incorreta
            }
        } else {
            res.redirect("/login"); // usuário não encontrado
        }
    }).catch(err => {
        console.error(err);
        res.redirect("/login");
    });
});

router.get("/logout", (req, res) => {
    req.session.user = undefined;
    res.redirect("/")
})

module.exports = router;
