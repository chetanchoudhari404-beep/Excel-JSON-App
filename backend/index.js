const express = require('express');
const cors = require('cors');
const jsonRoutes = require('./routes/json-routes'); 

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json()); 

// Json Routes
app.use('/json', jsonRoutes); 

// Test Route
app.get('/', (req, res) => {
    res.send('Hello World! Server is running.');
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});