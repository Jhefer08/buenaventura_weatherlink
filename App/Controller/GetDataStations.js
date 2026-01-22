var config= require('../Config/config')
const crypto=require("crypto")

function getParams(){
    var parameters = {
        "api-key": config.config["api-key"],
        "api-secret": config.config["api-secret"],
        "t": Math.floor(Date.now() / 1000)
    };

    var parameterNamesSorted = [];
    for (var parameterName in parameters) {
        parameterNamesSorted.push(parameterName);
    }
    parameterNamesSorted.sort();

    var apiSecret = parameters["api-secret"];

    parameterNamesSorted.splice(parameterNamesSorted.indexOf("api-secret"), 1);

    var data = "";
    for (var parameterName of parameterNamesSorted) {
        data = data + parameterName + parameters[parameterName];
    }

    var hmac = crypto.createHmac("sha256", apiSecret);
    hmac.update(data);
    var apiSignature = hmac.digest("hex");

    parameters["api-signature"] = apiSignature
    delete config.config["api-signature"];

    return parameters
}
module.exports = getParams()