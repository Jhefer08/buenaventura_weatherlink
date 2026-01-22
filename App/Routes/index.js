var router = require('express').Router()

var GeneralController=require('../Controller/GeneralController')

router.get('/', function(req, res) {
    res.json({ message: 'prueba rains ok'})
})

router.get('/getInsertData1Hour', function(req, res) {
    GeneralController.GetInsertData1hour().then(result=>{
        res.json(result)
    })
})
router.get('/getInsertDataInst', function(req, res) {
    GeneralController.GetInsertDataInst().then(result=>{
        res.json(result)
    })
})

module.exports = router