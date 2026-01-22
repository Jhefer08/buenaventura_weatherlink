const fs = require('fs').promises;
const path = require('path');
const process = require("process");
const routeLog = path.join(process.cwd(), './App/storage/Console1h.txt')
const routeBase = path.join(process.cwd(), './App/storage')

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
    var text = code + "\n"
    var a;

    if (fs.appendFile(routeLog, text)) {
        return "archivo escrito"
    } else {
        return "error"
    }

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
