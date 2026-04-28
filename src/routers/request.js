const express = require("express");
const requestRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");
const { connection } = require("mongoose");

requestRouter.post("/request/send/:status/:toUserId", userAuth, async (req, res) => {
  try {
    const toUserId = req.params.toUserId;
    const fromUserId = req.user._id; // id is coming form userAuth
    const status = req.params.status;

    const isAllowedStatus = ["ignored", "interested"];
    if (!isAllowedStatus.includes(status)) {
      return res.status(400).json({ message: "Invalid status type " + status });

    }
    const existingConnectionRequest = await ConnectionRequest.findOne({
      $or: [
        { fromUserId, toUserId },
        { fromUserId: toUserId, toUserId: fromUserId },
      ],
    })
    const toUser = await User.findById(toUserId);
    if (!toUser) {
      res.status(404).send({ message: "User not found." });
    }
    if (existingConnectionRequest) {
      return res.status(400).send({ message: "Connection request already exists!!" })
    }
    const connectionRequest = new ConnectionRequest({
      fromUserId, toUserId, status
    });
    const data = await connectionRequest.save();
    res.status(200).send({
      message: req.user.firstName + " is " +  status + " in " + toUser.firstName,
      data,
    });


  } catch (err) {
    res.status(500).send("Error :" + err.message);
  }
});

requestRouter.post("/request/review/:status/:requestId", userAuth, async (req, res) =>{
  try{
    const loggedInUser = req.user;
    const {status, requestId } = req.params;
    const allowedStatus = ["accepted", "rejected"];
    if(!allowedStatus.includes(status)){
         return res.status(400).json({message : "Status not allowed!"});
    }

    const connectionRequest = await ConnectionRequest.findOne({
      _id : requestId,
      toUserId : loggedInUser._id,
      status : "interested",
    });
    if(!connectionRequest){
      return res.status(404).json({ message : "Connection request not found"})
    }
   
    connectionRequest.status = status;
    const data = await connectionRequest.save();
    
    res.json({message : "Connection request " + status, data});
  }catch(err){
    res.status(400).send("Error :" + err.message);
  }
})


module.exports = requestRouter;