const fs = require('fs').promises;
const path = require('path');
const process = require("process");
const routeLog = path.join(process.cwd(), './App/storage/Console.txt')
const routeBase = path.join(process.cwd(), './App/storage')

const moment = require('moment')

// function write(code) {
//     var text = code + "\n"
//     var a;

//     if (fs.appendFile(route, text)) {
//         return "archibo escrito"
//     } else {
//         return "error"
//     }

// }

function writeLog(code) {
    // var a;

    // if (fs.appendFile(routeLog, text)) {
    //     return "archivo escrito"
    // } else {
    //     return "error"
    // }


    const dateFile = moment().format('yyyy_MM_DD')
    const filePath = path.join(process.cwd(), `./src/storage/${dateFile}_log.txt`)
    const contenido = code + "\n"

    fs.writeFile(filePath, contenido, { flag: 'a+' }, (err) => {
        if (err) {
            console.error('Error al escribir en el archivo:', err);
        } else {
            return 'Contenido escrito con éxito en el archivo o archivo creado.'
        }
    })

}

// function searchCode(code) {
//     var arc = require('fs')

//     var archivo= arc.readFileSync(route,'UTF-8').toString()

//     var indexSearch=archivo.indexOf(code)

//     if (indexSearch!==-1)
//         return true
//     else
//         return false
// }

module.exports = {
    // write,
    writeLog,
    // searchCode:searchCode
}
