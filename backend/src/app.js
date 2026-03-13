const express=require('express');
const execRouter = require('./routes/execution.route');
const cors=require('cors');

const app=express();

app.use(cors())

app.use(express.json());

//health-check end-point
app.use('/api',execRouter)


module.exports=app;