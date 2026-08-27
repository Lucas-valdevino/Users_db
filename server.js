import 'dotenv/config.js';
import express from "express";
import mysql from "mysql2/promise";

import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './swagger-output.json' with{type: 'json'}

const app = express();

const port = process.env.SERVER_PORT;

app.use (express.json());
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const pool = mysql.createPool({
    host:process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0    
})

app.get("/users", async (req,res) => {
    try{
        const[rows] = await pool.query("SELECT * FROM users ");
        res.json({"result": rows});
    }
    catch(error){
        console.error(Error);
        return res.status(500).json({msg: "Erro ao listar usuários!"});
    }
    
});

app.post("/users", async (req,res) =>{
    try{
        const {nome,sexo} = req.body;
        const [ressult] = await pool.query("INSERT INTO users VALUES (null, ?, ?);",
            [nome,sexo]
            
        )
        return res.status(201).json({msg: " usuários criado !"});
    }
    catch(error){
        console.error(error)
        return res.status(500).json({ msg: "Erro ao Criar usuário"})
    }
});



app.delete("/users/:id", async (req, res) => {
    try{
    // 1. Pega o ID da URL
    const idUsuario = Number( req.params.id);

    // 2. Deleta direto no banco de dados
     const [result] = await pool.query("DELETE FROM users WHERE id = ?", [idUsuario]);
    
     if(result.affectedRows != 1 ){
         return res.status(400).json({Resultado: "Usuarios não encontrado!"})
     }
    }
    catch(error){
    // 3. Responde que deu certo
    return res.status(500).json({msg:"Erro ao ao deletar usuarios"})
   }
});


app.patch("/users/:id", async (req,res) =>{
    try{
        const idUsuario = Number( req.params.id);
        const {nome,sexo} = req.body;
    
  
        const [uptade]  = await pool.query("UPDATE  users  SET nome = ?, sexo = ? WHERE id = ?",[nome,sexo,idUsuario]);
       
        if(uptade.affectedRows === 0  ){
         return res.status(400).json({Resultado: "Usuarios não encontrado!"})
        }
        return res.status(201).json({Resultado: "Usuário atualizado"})
    }
    catch(error){
    return res.status(500).json({Usuário: " Não foi Atualizado!"})
    }

})

app.listen(port,() =>{
    console.log("Servidor na porta: " + port);
    
});
