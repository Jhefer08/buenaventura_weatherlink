var express = require('express')
var app = express()
var bodyParser = require('body-parser')
var cron = require('node-cron')
var port = process.env.PORT || 9191

app.use(bodyParser.urlencoded({extended: true}))
app.use(bodyParser.json())

var router = require('./App/Routes')
const generalController = require("./App/Controller/GeneralController")
const archiveController = require("./App/Controller/archiveController")

app.use('/api', router)
app.listen(port, () => {
    console.log('API escuchando en el puerto ' + port)
})

// //  var min = new Date().getMinutes();

// //  if (min === 0) {
// //      (async() => { await generalController.GetInsertData1hour() })()
// //      archiveController.writeLog(" cada 1 hora "+ new Date().toLocaleString() + " OK");
// //  }

//  generalController.GetInsertDataInst();
//  archiveController.writeLog(" cada 5 min "+ new Date().toLocaleString() + " OK");

// cron.schedule("*/5 * * * * *",()=>{
//     console.log(new Date().getSeconds());
//     if (new Date().getSeconds()==40) {
//         process.exit(2)
//     }
// })
// // var count = 0;
// // cron.schedule('* * * * *', () => {
// //     var min = new Date().getMinutes()
// //     console.log(min);
// //     console.log(count);
// //     if (min === 0 || min === 5) {
// //         generalController.GetInsertData1hour()
// //     }
// //     if (min % 5 === 0) {
// //         // console.log('test');
// //         generalController.GetInsertDataInst()
// //     }
// //     if (count==4) {
// //         process.exit()
// //     }
// //     count+=1
// // })


