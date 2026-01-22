var config = require('../config/config')
var getDataStations = require('../controller/getDataStations')
var getDataByStations1Hour = require('../Controller/GetDataByStation1Hour')
var getDataByStationInstant = require('../Controller/GetDataByStationInstant')
var axios = require('axios')
const express = require("express")

const archiveController = require('./archiveController')
const archiveController1h = require('./archiveController1h')
const moment = require('moment')

const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));


async function GetInsertData1hour() {

    try {
        var paramStations = getDataStations

        var urlGetStations = config.baseUrl + "stations?api-key=" + paramStations["api-key"] + "&t=" + paramStations["t"] + "&api-signature=" + paramStations['api-signature']

        let dataStations = await fetch(urlGetStations).then((respuesta) => {
            return respuesta.json()
        }).then((resp) => {
            return resp.stations
        });

        let cont = 0;
        var objetos = [];
        for (const element of dataStations) {
            for (let h = 0; h <= 6; h++) {
                const timeMarkActual = Math.floor((moment().subtract(h, 'hours').add(2,'minutes').valueOf()) / 1000)
                const timeMarkMenos1 = Math.floor((moment().subtract(h + 1, 'hours').add(2,'minutes').valueOf()) / 1000)
                const insertTimestamp= moment().subtract(h, 'hours').toISOString()

                const dataStation = getDataByStations1Hour.getParamsStationId(element.station_id, timeMarkActual, timeMarkMenos1)

                const url2 = config.baseUrl + "historic/" + element.station_id + "?api-key=" + dataStation["api-key"] + "&t=" + dataStation["t"] + "&start-timestamp=" + dataStation['start-timestamp'] + "&end-timestamp=" + dataStation['end-timestamp'] + "&api-signature=" + dataStation['api-signature']

                var dato = await fetch(url2).then((respuesta) => {
                    return respuesta.json()
                }).then((resp) => {
                    return resp
                });

                var datoSensorGen = {}
                var datoSensorBar = {}
                var datoWindDir = 0

                if (dato.sensors[cont].data[0]) {
                    if (cont === 2) {
                        datoSensorGen = dato.sensors[2].data[0]
                        datoSensorBar = dato.sensors[0].data[0]
                        datoWindDir = dato.sensors[2].data[0]["wind_dir_of_prevail"]
                    } else {
                        datoSensorGen = dato.sensors[0].data[0]
                        datoSensorBar = dato.sensors[1].data[0]
                        datoWindDir = dato.sensors[0].data[0]["wind_dir_of_prevail"]
                    }

                    if (cont === 0) {
                        objetos.push({
                            'tag': "\\000000000:Mirador_Lluvia.API",
                            'valor': datoSensorGen["rainfall_mm"],
                            'time':insertTimestamp
                        })
                        objetos.push({
                            'tag': "\\000000000:Mirador_Evaporacion.API",
                            'valor': Number((parseFloat(datoSensorGen["et"]) * 25.4).toFixed(1)),
                            'time':insertTimestamp
                        })
                        objetos.push({
                            'tag': "\\000000000:Mirador_AltaVelocidadViento.API",
                            'valor': Number((parseFloat(datoSensorGen["wind_speed_hi"]) / 2.237).toFixed(1)),
                            'time':insertTimestamp
                        })
                        objetos.push({
                            'tag': "\\000000000:Mirador_Barometro.API",
                            'valor': Number((parseFloat(datoSensorBar["bar_sea_level"]) * 33.864).toFixed(1)),
                            'time':insertTimestamp
                        })

                    } else if (cont === 1) {
                        objetos.push({
                            'tag': "\\000000000:CienegaNorte_Lluvia.API",
                            'valor': datoSensorGen["rainfall_mm"],
                            'time':insertTimestamp
                        })
                        objetos.push({
                            'tag': "\\000000000:CienegaNorte_Evaporacion.API",
                            'valor': Number((parseFloat(datoSensorGen["et"]) * 25.4).toFixed(1)),
                            'time':insertTimestamp
                        })
                        objetos.push({
                            'tag': "\\000000000:CienegaNorte_AltaVelocidadViento.API",
                            'valor': Number((parseFloat(datoSensorGen["wind_speed_hi"]) / 2.237).toFixed(1)),
                            'time':insertTimestamp
                        })
                        objetos.push({
                            'tag': "\\000000000:CienegaNorte_Barometro.API",
                            'valor': Number((parseFloat(datoSensorBar["bar_sea_level"]) * 33.864).toFixed(1)),
                            'time':insertTimestamp
                        })

                    } else if (cont === 2) {
                        objetos.push({
                            'tag': "\\000000000:Campamento_Lluvia.API",
                            'valor': datoSensorGen["rainfall_mm"],
                            'time':insertTimestamp
                        })
                        objetos.push({
                            'tag': "\\000000000:Campamento_Evaporacion.API",
                            'valor': Number((parseFloat(datoSensorGen["et"]) * 25.4).toFixed(1)),
                            'time':insertTimestamp
                        })
                        objetos.push({
                            'tag': "\\000000000:Campamento_AltaVelocidadViento.API",
                            'valor': Number((parseFloat(datoSensorGen["wind_speed_hi"]) / 2.237).toFixed(1)),
                            'time':insertTimestamp
                        })
                        objetos.push({
                            'tag': "\\000000000:Campamento_Barometro.API",
                            'valor': Number((parseFloat(datoSensorBar["bar_sea_level"]) * 33.864).toFixed(1)),
                            'time':insertTimestamp
                        })
                    }
                }
            }
            cont++
        }

        return objetos

        // for (const element of objetos) {
        //     let dataPoint = await fetch(config.confPiWepApi.base_web_api + "attributes?path=\\\\" + config.confPiWepApi.serverName + element.tag)
        //         .then((respuesta) => {
        //             return respuesta.json()
        //         }).then((resp) => {
        //             return resp
        //         });

        //     // var newFecha = new Date();
        //     // newFecha.setHours(newFecha.getHours(), 0, 0, 0);

        //     const insTime= moment(element.time).set({'minute':0,'seconds':0,'millisecond':0}).toISOString();
  
        //     var webiD = dataPoint.WebId;

        //     // "Value": element.valor > 0 ? parseFloat(element.valor) : 0
        //     // console.log(webiD);
        //     let dataBody = {
        //         "Timestamp": insTime,
        //         "Value": element.valor
        //     }

        //     console.log(dataBody);

        //     var pas = config.confPiWepApi.username + ":" + config.confPiWepApi.password
        //     var autorizationHash = new Buffer.from(pas).toString('base64');

        //     let configPost = {
        //         headers: {
        //             "Content-Type": "application/json",
        //             "X-Requested-With": "message/http",
        //             Authorization: "Basic " + autorizationHash
        //         }
        //     }
        //     let urlOk = config.confPiWepApi.base_web_api + "streams/" + webiD + "/value";

        //     axios.post(urlOk, dataBody, configPost)
        //     .then(response => {
        //         archiveController1h.writeLog('saved: ' + element.tag+' a las: '+newFecha.toISOString())
        //         return response.data
        //     }).catch((error)=>{
        //         archiveController1h.writeLog(error.toString())
        //     })
        //      console.log('saved: ' + element.tag)
        // }

    } catch (error) {
        archiveController1h.writeLog(error)
        return error
    }
}

async function GetInsertDataInst() {
    try {

        var paramStations = getDataStations

        var urlGetStations = config.baseUrl + "stations?api-key=" + paramStations["api-key"] + "&t=" + paramStations["t"] + "&api-signature=" + paramStations['api-signature']

        let dataStationsInst = await fetch(urlGetStations).then((respuesta) => {
            return respuesta.json()
        }).then((resp) => {
            return resp.stations
        });

        let cont = 0;
        var objetosIns = [];
        for (const element of dataStationsInst) {

            var dataStationInst = getDataByStationInstant.getParamsStationInstId(element.station_id)

            var urlIns = config.baseUrl + "current/" + element.station_id + "?api-key=" + dataStationInst["api-key"] + "&t=" + dataStationInst["t"] + "&api-signature=" + dataStationInst['api-signature']

            var datoIns = await fetch(urlIns).then((respuesta) => {
                return respuesta.json()
            }).then((resp) => {
                return resp
            });



            const datoSensorGenIns = datoIns.sensors.find(
                (sensor) => sensor.data_structure_type === 10
            ).data[0];

            const datoWindDirIns = datoSensorGenIns.wind_dir_last

            const datoSensorBarIns = datoIns.sensors.find(
                (sensor) => sensor.data_structure_type === 12
            ).data[0];


            var datoWindDirStringIns = ""

            switch (true) {
                case datoWindDirIns >= 0 && datoWindDirIns < 11.25:
                    datoWindDirStringIns = "N"
                    break;
                case datoWindDirIns >= 11.25 && datoWindDirIns < 33.75:
                    datoWindDirStringIns = "NNE"
                    break;
                case datoWindDirIns >= 33.75 && datoWindDirIns < 56.25:
                    datoWindDirStringIns = "NE"
                    break;
                case datoWindDirIns >= 56.25 && datoWindDirIns < 78.25:
                    datoWindDirStringIns = "NNE"
                    break;
                case datoWindDirIns >= 78.25 && datoWindDirIns < 101.25:
                    datoWindDirStringIns = "E"
                    break;
                case datoWindDirIns >= 101.25 && datoWindDirIns < 123.25:
                    datoWindDirStringIns = "ESE"
                    break;
                case datoWindDirIns >= 123.25 && datoWindDirIns < 146.25:
                    datoWindDirStringIns = "SE"
                    break;
                case datoWindDirIns >= 146.25 && datoWindDirIns < 168.75:
                    datoWindDirStringIns = "SSE"
                    break;
                case datoWindDirIns >= 168.75 && datoWindDirIns < 191.25:
                    datoWindDirStringIns = "S"
                    break;
                case datoWindDirIns >= 191.25 && datoWindDirIns < 213.75:
                    datoWindDirStringIns = "SSW"
                    break;
                case datoWindDirIns >= 213.75 && datoWindDirIns < 236.25:
                    datoWindDirStringIns = "SW"
                    break;
                case datoWindDirIns >= 236.25 && datoWindDirIns < 258.75:
                    datoWindDirStringIns = "WSW"
                    break;
                case datoWindDirIns >= 258.75 && datoWindDirIns < 281.25:
                    datoWindDirStringIns = "W"
                    break;
                case datoWindDirIns >= 281.25 && datoWindDirIns < 303.75:
                    datoWindDirStringIns = "WNW"
                    break;
                case datoWindDirIns >= 303.75 && datoWindDirIns < 326.25:
                    datoWindDirStringIns = "NW"
                    break;
                case datoWindDirIns >= 326.25 && datoWindDirIns < 348.75:
                    datoWindDirStringIns = "NNW"
                    break;
                case datoWindDirIns >= 348.75 && datoWindDirIns <= 360:
                    datoWindDirStringIns = "N"
                    break;
            }

            if (cont === 0) {
                objetosIns.push({
                    'tag': "\\000000000:Mirador_Lluvia_acumulado_mensual.API",
                    'valor': datoSensorGenIns["rainfall_monthly_mm"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_Lluvia_acumulado_anual.API",
                    'valor': datoSensorGenIns["rainfall_year_mm"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_Lluvia_Current.API",
                    'valor': datoSensorGenIns["rainfall_last_15_min_mm"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_Humedad.API",
                    'valor': datoSensorGenIns["hum"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_Temperatura.API",
                    'valor': Number(((parseFloat(datoSensorGenIns["temp"]) - 32) * 0.5556).toFixed(2))
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_Presion.API",
                    'valor': Number((parseFloat(datoSensorBarIns["bar_absolute"]) * 33.864).toFixed(1))
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_VelocidadViento.API",
                    'valor': Number((parseFloat(datoSensorGenIns["wind_speed_last"]) / 2.237).toFixed(1))
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_DireccionViento.API",
                    'valor': datoWindDirStringIns.toString()
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_RadiacionSolar.API",
                    'valor': datoSensorGenIns["solar_rad"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_IndiceUV.API",
                    'valor': datoSensorGenIns["uv_index"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_AltoIndiceUV.API",
                    'valor': datoSensorGenIns["uv_index"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Mirador_MaxIntensidadLluvia.API",
                    'valor': datoSensorGenIns["rain_rate_last_in"]
                })

            } else if (cont === 1) {
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_Lluvia_acumulado_mensual.API",
                    'valor': datoSensorGenIns["rainfall_monthly_mm"]
                })
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_Lluvia_acumulado_anual.API",
                    'valor': datoSensorGenIns["rainfall_year_mm"]
                })
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_Lluvia_Current.API",
                    'valor': datoSensorGenIns["rainfall_last_15_min_mm"]
                })
                objetosIns.push({ 'tag': "\\000000000:CienegaNorte_Humedad.API", 'valor': datoSensorGenIns["hum"] })
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_Temperatura.API",
                    'valor': Number(((parseFloat(datoSensorGenIns["temp"]) - 32) * 0.5556).toFixed(2))
                })
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_Presion.API",
                    'valor': Number((parseFloat(datoSensorBarIns["bar_absolute"]) * 33.864).toFixed(1))
                })
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_VelocidadViento.API",
                    'valor': Number((parseFloat(datoSensorGenIns["wind_speed_last"]) / 2.237).toFixed(1))
                })
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_DireccionViento.API",
                    'valor': datoWindDirStringIns.toString()
                })
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_RadiacionSolar.API",
                    'valor': datoSensorGenIns["solar_rad"]
                })
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_IndiceUV.API",
                    'valor': datoSensorGenIns["uv_index"]
                })
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_AltoIndiceUV.API",
                    'valor': datoSensorGenIns["uv_index"]
                })
                objetosIns.push({
                    'tag': "\\000000000:CienegaNorte_MaxIntensidadLluvia.API",
                    'valor': datoSensorGenIns["rain_rate_last_in"]
                })

            } else if (cont === 2) {
                objetosIns.push({
                    'tag': "\\000000000:Campamento_Lluvia_acumulado_mensual.API",
                    'valor': datoSensorGenIns["rainfall_monthly_mm"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Campamento_Lluvia_acumulado_anual.API",
                    'valor': datoSensorGenIns["rainfall_year_mm"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Campamento_Lluvia_Current.API",
                    'valor': datoSensorGenIns["rainfall_last_15_min_mm"]
                })
                objetosIns.push({ 'tag': "\\000000000:Campamento_Humedad.API", 'valor': datoSensorGenIns["hum"] })
                objetosIns.push({
                    'tag': "\\000000000:Campamento_Temperatura.API",
                    'valor': Number(((parseFloat(datoSensorGenIns["temp"]) - 32) * 0.5556).toFixed(2))
                })
                objetosIns.push({
                    'tag': "\\000000000:Campamento_Presion.API",
                    'valor': Number((parseFloat(datoSensorBarIns["bar_absolute"]) * 33.864).toFixed(1))
                })
                objetosIns.push({
                    'tag': "\\000000000:Campamento_VelocidadViento.API",
                    'valor': Number((parseFloat(datoSensorGenIns["wind_speed_last"]) / 2.237).toFixed(1))
                })
                objetosIns.push({
                    'tag': "\\000000000:Campamento_DireccionViento.API",
                    'valor': datoWindDirStringIns.toString()
                })
                objetosIns.push({
                    'tag': "\\000000000:Campamento_RadiacionSolar.API",
                    'valor': datoSensorGenIns["solar_rad"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Campamento_IndiceUV.API",
                    'valor': datoSensorGenIns["uv_index"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Campamento_AltoIndiceUV.API",
                    'valor': datoSensorGenIns["uv_index"]
                })
                objetosIns.push({
                    'tag': "\\000000000:Campamento_MaxIntensidadLluvia.API",
                    'valor': datoSensorGenIns["rain_rate_last_in"]
                })
            }
            cont++
        }
        return objetosIns

        // for (const element of objetosIns) {
        //     let dataPointIns = await fetch(config.confPiWepApi.base_web_api + "attributes?path=\\\\" + config.confPiWepApi.serverName + element.tag)
        //         .then((respuesta) => {
        //             return respuesta.json()
        //         }).then((resp) => {
        //             return resp
        //         });

        //     var newFecha = new Date();

        //     var webiD = dataPointIns.WebId;

        //     // "Value": element.valor > 0 ? parseFloat(element.valor) : 0
        //     // console.log(webiD);
        //     let dataBody = {
        //         "Timestamp": newFecha.toISOString(),
        //         "Value": element.valor
        //     }

        //     var pas = config.confPiWepApi.username + ":" + config.confPiWepApi.password
        //     var autorizationHash = new Buffer.from(pas).toString('base64');

        //     let configPost = {
        //         headers: {
        //             "Content-Type": "application/json",
        //             "X-Requested-With": "message/http",
        //             Authorization: "Basic " + autorizationHash
        //         }
        //     }
        //     let urlIns = config.confPiWepApi.base_web_api + "streams/" + webiD + "/value";

        //     axios.post(urlIns, dataBody, configPost)
        //     .then(response => {
        //         archiveController.writeLog('saved: ' + element.tag+' a las: '+newFecha.toISOString())
        //         return response.data
        //     }).catch((error)=>{
        //         archiveController.writeLog(error.toString())
        //     })
        //     console.log('saved: ' + element.tag+' a las: '+newFecha.toISOString())
        // }
    } catch (e) {
        return e
    }
}

module.exports = {
    GetInsertData1hour: GetInsertData1hour,
    GetInsertDataInst: GetInsertDataInst
}