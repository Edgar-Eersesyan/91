import express, {urlencoded} from 'express';
import db from "./config/db.js";
import cors from "cors";
const app = express();
app.use(urlencoded({ extended: true }));
app.use(cors());
app.use(express.json());

app.get('/users', async (req, res) => {
    let [row]=await db.query("SELECT * FROM users")

    res.json(row)
})

app.post('/user', async (req, res) => {
    let {name, email} = req.body;
    let [query]=await db.query("INSERT INTO users (name, email) values (?,?)", [name, email])
    res.json({
        id:query.insertId,
        name,
        email
    })
})
app.post('/debt', async (req, res) => {
    let {user_id, name,price} = req.body
    if(!user_id || !name || !price){
        return res.json({error: "Please enter a valid user"})
    }

    let [query]=await db.query("INSERT INTO debts (name,user_id,price) VALUES (?,?,?)", [name, user_id, price])
    res.json({
        id:query.insertId,
        name,
        user_id,
        price,
    })

})

app.get('/debts/:id', async (req, res) => {
    let id = req.params.id;
    let [row]=await db.query("SELECT * FROM debts where user_id=?", [id])
    res.json(row)
})
app.get('/debts', async (req, res) => {
    let [query] = await db.query("SELECT * FROM debts")
    res.json(query)
})

app.delete('/debt/:id', async (req, res) => {
    let id = req.params.id;
    let [row]=await db.query("DELETE FROM debts where id=?", [id])


    res.json({message:"Debt deleted"})
})
app.delete('/user/:id', async (req, res) => {
    let id = req.params.id;
    let [query]=await db.query("DELETE FROM users WHERE id=?", [id])
    res.json({message:"User deleted"})
})










const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`Server started on port ${port}`);
})