const express=require('express');
const execRouter=express.Router();
const apiRequest=require("../controllers/execution.controller.js");

execRouter.post('/request',apiRequest);


module.exports=execRouter;