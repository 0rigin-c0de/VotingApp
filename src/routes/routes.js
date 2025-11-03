import express from 'express';
import { createCandidate, getallCandidate, updateCandidate, voteCandidate, voteCount } from "../controllers/candidate.controller.js";
import { getElectionResult } from "../controllers/resultControllers.js";
import {
  loginUser,
  signupUser,
  userProfile
} from '../controllers/user.controller.js';
import { jwtAuth } from "../middlewares/jwt.js";

const router=express.Router();
router.post('/signup', signupUser);
router.post('/login', jwtAuth, loginUser);

router.get('/', getallCandidate);
router.post('/vote/:candidateId', jwtAuth, voteCandidate); 
router.get('/vote/counts', voteCount);
router.get('/results', getElectionResult);
router.get('/profile/:id', jwtAuth, userProfile);
router.post('/', jwtAuth, createCandidate); 
router.put('/:candidateId', jwtAuth, updateCandidate);

export default router;
