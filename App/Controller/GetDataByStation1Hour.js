const config = require('../Config/config')
const crypto = require("crypto");

function getParamsStationId(stationId, AcTim, Men1Tim) {
    var params = {
        "api-key": config.config["api-key"],
        "api-secret": config.config["api-secret"],
        "t": Math.floor(Date.now() / 1000)
    };
    params['station-id'] = stationId
    
    // var startFecha = new Date()
    // var stime= startFecha.setMinutes(startFecha.getMinutes() - 60)
    //
    params['start-timestamp'] = Men1Tim
    params['end-timestamp'] = AcTim

    var parameterNamesSorted = [];
    for (var parameterName in params) {
        parameterNamesSorted.push(parameterName);
    }

    parameterNamesSorted.sort();

    var apiSecret = params["api-secret"];
    delete params["api-secret"]
    parameterNamesSorted.splice(parameterNamesSorted.indexOf("api-secret"), 1);

    var data = "";
    for (var parameterName of parameterNamesSorted) {
        data = data + parameterName + params[parameterName];
    }
    var hmac = crypto.createHmac("sha256", apiSecret);
    hmac.update(data);
    var apiSignature = hmac.digest("hex");


    params["api-signature"] = apiSignature
    return params
}

module.exports = {
    getParamsStationId: getParamsStationId
}