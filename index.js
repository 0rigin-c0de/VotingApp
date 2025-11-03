import cors from 'cors';
import bodyParser from 'body-parser';
import express from 'express';
import connectDb from './src/db/connection.js';
import { default as candidateRoutes, default as userRoutes } from './src/routes/routes.js';


const app = express();

app.use(cors({
  origin: (origin, callback) => {
    callback(null, true); 
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

connectDb();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/user', userRoutes);
app.use('/candidate', candidateRoutes);

app.listen(process.env.PORT, () =>
  console.log(`Server is running on ${process.env.PORT}`)
);