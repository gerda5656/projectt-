import express from 'express'
import apiRoutes from './routes/apiRoutes.js'
import mongoose from 'mongoose'

const app = express()
app.use(express.json())
app.use(express.static('public'))

const dbURI ='mongodb+srv://gerdaiv56:Mega5656@cluster0.q6kjx7d.mongodb.net/';
mongoose.connect(dbURI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(result => {
        app.listen(3000);
        console.log('Connected to MongoDB');
    })
    .catch(err => console.log(err));



app.set('view engine', 'ejs')

// routes
app.use('/api', apiRoutes)
app.get('/', (req, res) => res.render('home'));
