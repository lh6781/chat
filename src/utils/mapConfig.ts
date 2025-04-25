import L from 'leaflet'
import axios from 'axios'
import mapTool from './mapTool'
import api from '@/utils/api/api'
import { convertRiverData_paths } from '@/utils/functionUtils'
import { useClickStore } from '@/stores/eventStore'
import lbh from '@/assets/jsonFile/lbh.json'

const getImageUrl = (url: any) => {
  return new URL(url, import.meta.url).href
}
let token = 'd3d10e7cdebaef9ca368bf7d930bad1a'
let baseUrl = 'http://cj.zxslsoft.com:8089'
// let baseUrl = 'http://120.78.84.109:8089'
let _mapMsg: any = {}
import jsonData from '@/assets/jsonFile/river_20210519_1__L_SHAN.json' // 导入 JSON 文件
let river = jsonData
_mapMsg.mapServers = {
  tdt: {
    id: 'tdt',
    name: '天地图',
    img: '',
    url: `https://t0.tianditu.gov.cn/DataServer?T=img_c&x={x}&y={y}&l={z}&tk=` + token,
    urlData: `https://t0.tianditu.gov.cn/DataServer?T=img_c&x={x}&y={y}&l={z}&tk=` + token,
    dataSourceName: ['STHJJSJY:JCDL_SJYY_PG'],
    urlWMS: `https://t0.tianditu.gov.cn/DataServer?T=img_c&x={x}&y={y}&l={z}&tk=` + token,
    layerType: 'base',
    layerControl: 'specialtyLayer',
    // serverFunType: 'tiledMapLayer',
    serverFunType: (_this: any, msg: any, params: any, callback: any) => {
      if (_this.layerAll.value[msg.id] && _this.map.value.hasLayer(_this.layerAll.value[msg.id])) {
        _this.map.value.removeLayer(_this.layerAll.value[msg.id])
      }
      _this.layerAll.value[msg.id] = L.tileLayer(msg.url, msg.style)
      msg.show && _this.layerAll.value[msg.id].addTo(_this.map.value)
    },
    show: false,
    style: {
      zoomOffset: 1,
      tileSize: 256,
      minZoom: 7,
      maxZoom: 17
    },
    listenMapZoom(zoom: any, mapConfig: any, _this: any, msg: any) {}
  },
  cqsyx: {
    id: 'cqsyx',
    name: '重庆市影像',
    img: '',
    url: `${baseUrl}/hkysxmTiles/重庆市影像tiles/{z}/{x}/{y}.png`,
    urlData: '',
    dataSourceName: '',
    urlWMS: '',
    layerType: 'base',
    layerControl: 'specialtyLayer',
    serverFunType: 'tiledMapLayer',
    show: true,
    style: {
      maxZoom: 30,
      minZoom: 1
    }
  },
  cqsxjlt: {
    id: 'cqsxjlt',
    name: '重庆市县界立体',
    img: '',
    url: `${baseUrl}/geoserver/hkysxmGIS/wms`,
    urlData: '',
    dataSourceName: '',
    urlWMS: '',
    layerType: 'base',
    layerControl: 'specialtyLayer',
    serverFunType: 'wmsMapLayer',
    show: true,
    style: {
      layers: 'hkysxmGIS:重庆市县界立体',
      format: 'image/png',
      transparent: true,
      version: '1.1.0',
      opacity: 0.5
    }
  },
  cqsjlt: {
    id: 'cqsjlt',
    name: '重庆市界立体',
    img: '',
    url: `${baseUrl}/geoserver/hkysxmGIS/wms`,
    urlData: '',
    dataSourceName: '',
    urlWMS: '',
    layerType: 'base',
    layerControl: 'specialtyLayer',
    serverFunType: 'wmsMapLayer',
    show: true,
    style: {
      layers: 'hkysxmGIS:重庆市界立体',
      format: 'image/png',
      transparent: true,
      version: '1.1.0',
      zIndex: 0
    }
  },
  hqssqx: {
    id: 'hqssqx',
    name: '重庆市水系线',
    img: '',
    url: `${baseUrl}/geoserver/hkysxmGIS/wms`,
    urlData: '',
    dataSourceName: '',
    urlWMS: '',
    layerType: 'base',
    layerControl: 'specialtyLayer',
    serverFunType: 'wmsMapLayer',
    show: true,
    style: {
      layers: 'hkysxmGIS:重庆市水系线',
      format: 'image/png',
      transparent: true,
      version: '1.1.0'
    }
  },
  gyyq: {
    id: 'gyyq',
    name: '工业园区',
    img: '',
    url: '',
    urlData: '',
    dataSourceName: '',
    urlWMS: '',
    layerType: 'base',
    layerControl: 'specialtyLayer',
    show: true,
    serverFunType: (_this: any, msg: any, params: any, callback: any) => {
      _this.layerAll.value[msg.id] && _this.layerAll[msg.id].clearLayers()
      const geojsonUrl = `${baseUrl}/geoserver/hkysxmGIS/wms?service=WMS&version=1.1.0&request=GetMap&layers=hkysxmGIS%3A%E5%B7%A5%E4%B8%9A%E5%9B%AD%E5%8C%BA&bbox=106.9507018291668%2C29.53619935178358%2C108.42033973081084%2C30.759571279781824&width=768&height=639&srs=EPSG%3A4490&styles=&format=geojson`
      axios
        .get(geojsonUrl)
        .then((response) => {
          const geojsonData = response.data
          _this.layerAll.value[msg.id] = L.geoJSON(geojsonData, {
            style: function (feature) {
              return {
                // fillColor: 'rgba(255,198,24,0.5)',  // 填充颜色
                // weight: 2,
                // opacity: 1,
                color: '#ffc618', // 边框颜色
                fillOpacity: 0 // 填充透明度
              }
            },
            interactive: false,
            onEachFeature: function (feature, layer) {
              if (feature.properties && feature.properties.mc) {
                layer.bindPopup(feature.properties.mc)
              }
            }
          })
          msg.show &&
            !_this.map.value.hasLayer(_this.layerAll.value[msg.id]) &&
            _this.layerAll.value[msg.id].addTo(_this.map.value)
        })
        .catch((error) => {})
    }
  },
  sxtSxEchart: {
    id: 'sxtSxEchart',
    name: '水系流动效果',
    img: '',
    url: '',
    urlData: '',
    dataSourceName: '',
    urlWMS: '',
    layerType: 'base',
    layerControl: 'specialtyLayer',
    show: true,
    serverFunType: (_this: any, msg: any, params: any, siteList: any, flag: any) => {
      if (!params) params = {}
      // 检查并移除旧图层
      if (_this.layerAll.value[msg.id] && _this.map.value.hasLayer(_this.layerAll.value[msg.id])) {
        _this.map.value.removeLayer(_this.layerAll.value[msg.id])
      }

      let data = [...river.features]
      let names = [
        '嘉陵江',
        '长江',
        '乌江',
        '袁家溪',
        '龙溪河',
        '御临河',
        '大洪河',
        '龙宝河',
        '后溪河'
      ]
      // 渲染河流
      let busLines: any = convertRiverData_paths(data).filter((river: any) =>
        names.includes(river.name)
      )
      lbh.forEach((collection) => {
        collection.features.forEach((feature) => {
          if (feature.geometry.type === 'MultiLineString') {
            feature.geometry.coordinates.forEach((line) => {
              busLines.push({
                coords: line.map((coord) => [coord[0], coord[1]]), // 使用 coords 属性
                name: collection.name,
                lineStyle: {
                  width: 3
                },
                effect: {
                  symbolSize: 3
                }
              })
            })
          }
        })
      })
      // 创建 ECharts 配置项
      let option: EChartsOption = {}
      if (Object.keys(params).length) {
        option = {
          series: [
            {
              type: 'lines',
              coordinateSystem: 'leaflet',
              polyline: true,
              data: busLines,
              lineStyle: {
                opacity: 0.5,
                width: 2,
                color: '#00f6ab11'
              },
              progressive: 200,
              zlevel: 2,
              progressiveThreshold: 500,
              effect: {
                period: 4,
                show: true,
                trailLength: 0.1,
                symbolSize: 4,
                color: '#31fdfd'
              }
            }
          ]
        }
      } else {
        option = {
          series: [
            {
              type: 'lines',
              coordinateSystem: 'leaflet',
              polyline: true,
              data: busLines,
              lineStyle: {
                opacity: 1,
                width: 6,
                color: 'rgba(16,121, 255, .8)'
              },
              progressive: 200,
              zlevel: 2,
              progressiveThreshold: 500,
              effect: {
                period: 4,
                show: true,
                trailLength: 10,
                symbolSize: 100,
                color: '#31fdff'
              }
            }
          ]
        }
      }
      ;(_this.layerAll.value[msg.id] as any) = new (L as any).supermap.EchartsLayer(option)
      // 添加图层到地图
      msg.show && _this.layerAll.value[msg.id].addTo(_this.map.value)
      /**
       * river2
       */
      if (
        _this.layerAll.value[msg.id + 'xx'] &&
        _this.map.value.hasLayer(_this.layerAll.value[msg.id + 'xx'])
      ) {
        _this.map.value.removeLayer(_this.layerAll.value[msg.id + 'xx'])
      }
      _this.layerAll.value[msg.id + 'xx'] = L.layerGroup()
      busLines.forEach((line: any) => {
        const latLngs = line.coords.map((coord: any) => L.latLng(coord[1], coord[0])) // 转换坐标
        const polyline = L.polyline(latLngs, {
          color: '',
          weight: line.lineStyle.width,
          opacity: 0
        })
        polyline.bindTooltip(line.name, { permanent: false, direction: 'top' })
        polyline.on('mouseover', (e) => {
          e.target.setStyle({ color: '#00f6ab', weight: line.lineStyle.width + 2, opacity: 1 }) // 高亮样式
          e.target.openTooltip(e.latlng)
        })

        polyline.on('mousemove', (e) => {
          e.target.openTooltip(e.latlng) // 更新工具提示位置
        })
        polyline.on('mouseout', (e) => {
          e.target.setStyle({ color: '', weight: line.lineStyle.width, opacity: 0 }) // 恢复样式
          e.target.closeTooltip() // 隐藏工具提示
        })
        _this.layerAll.value[msg.id + 'xx'].addLayer(polyline)
      })
      msg.show && _this.layerAll.value[msg.id + 'xx'].addTo(_this.map.value)
    }
  },
  ycybMx: {
    id: 'ycybMx',
    name: '预测预报',
    img: '',
    url: '',
    urlData: '',
    dataSourceName: '',
    urlWMS: '',
    layerType: 'base',
    layerControl: 'specialtyLayer',
    show: false,
    serverFunType: (_this: any, msg: any, params: any, callback: any) => {
      if (_this.layerAll.value[msg.id] && _this.map.value.hasLayer(_this.layerAll.value[msg.id])) {
        _this.map.value.removeLayer(_this.layerAll.value[msg.id])
      }
      let myImage: any = ''
      if (params.index == 0) {
        switch (params.name) {
          case '化学需氧量':
            myImage = new URL('@/assets/hxxyl.png', import.meta.url).href
            break
          case '水动力场':
            myImage = new URL('@/assets/sdlc.png', import.meta.url).href
            // myImage = new URL('@/assets/cs.png', import.meta.url).href
            break
          case '总磷':
            myImage = new URL('@/assets/TP.png', import.meta.url).href
            break
          case '氨氮':
            myImage = new URL('@/assets/ad.png', import.meta.url).href
            break
        }
      } else if (params.index == 1) {
        switch (params.name) {
          case '化学需氧量':
            myImage = new URL('@/assets/hxxyl1.png', import.meta.url).href
            break
          case '水动力场':
            myImage = new URL('@/assets/sdlc1.png', import.meta.url).href
            // myImage = new URL('@/assets/cs.png', import.meta.url).href
            break
          case '总磷':
            myImage = new URL('@/assets/zl1.png', import.meta.url).href
            break
          case '氨氮':
            myImage = new URL('@/assets/ad1.png', import.meta.url).href
            break
        }
      }

      // const bounds: any = [
      //   [29.662485122680664, 107.17888355255127], // 左下角坐标
      //   [29.721450805664062, 107.27587223052979] // 右上角坐标
      // ]
      const bounds: any = [
        [29.66784954073543, 107.1892690658686], // 左下角坐标
        // eslint-disable-next-line no-loss-of-precision
        [29.713168144226074, 107.27788925170898] // 右上角坐标
        // [29.71381187438965, 107.27771759033203] // 右上角坐标
      ]
      _this.layerAll.value[msg.id] = L.imageOverlay(myImage, bounds, {
        opacity: 1, // 透明度
        className: 'ycyb-image-overlay' // 自定义类名
      })
      mapTool.mapFlyTo(29.710121154785156, 107.22630500793457, 13)
      msg.show &&
        !_this.map.value.hasLayer(_this.layerAll.value[msg.id]) &&
        _this.layerAll.value[msg.id].addTo(_this.map.value)
    }
  }
}
_mapMsg.markers = {
  hkyLabel: {
    id: 'hkyLabel',
    name: '标签',
    needChangeParams: true,
    layerType: 'base',
    layerControl: 'markerLayer',
    img: 'mapImage/map-icon-gkdm.png',
    iconImgSrc: [],
    params: {},
    type: 'get',
    markerList: {},
    markerData: [],
    show: true,
    style: {
      opacity: 1,
      zIndex: 20,
      markers: true,
      className: ''
    },
    serverFunType: (_this: any, msg: any, params: any, callback: any) => {
      _this.layerAll.value[msg.id] && _this.layerAll.value[msg.id].clearLayers()
      !_this.layerAll.value[msg.id] && (_this.layerAll.value[msg.id] = L.layerGroup())
      msg.markerData = [
        { name: '长寿经开区晏家组团', lat: 29.790630340576172, lng: 106.9420337677002, id: 0 },
        { name: '涪陵高新区龙桥组团', lat: 29.701194763183594, lng: 107.28561401367188, id: 1 },
        { name: '白涛工业园区', lat: 29.574851989746094, lng: 107.5235366821289, id: 2 },
        { name: '万州经开区九龙园组团', lat: 30.73699951171875, lng: 108.39866638183594, id: 3 }
      ]
      msg.markerList = {}
      msg.markerData.map((rs: any) => {
        msg.markerList[rs.id] = msg.markerFun(_this, rs, msg)
        _this.layerAll.value[msg.id].addLayer(msg.markerList[rs.id])
      })
      _this.layerAll.value[msg.id].options = msg.style
      msg.show &&
        !_this.map.value.hasLayer(_this.layerAll.value[msg.id]) &&
        _this.layerAll.value[msg.id].addTo(_this.map.value)
    },
    markerFun: (_this: any, rs: any, msg: any) => {
      let marker = L.marker(new L.LatLng(rs.lat, rs.lng), {
        icon: msg.createLabelIcon(rs.name)
      })
      marker.setZIndexOffset(501)
      marker.on({
        click: (marker) => {}
      })
      return marker
    },
    createLabelIcon(label: any) {
      return L.divIcon({
        className: 'custom-label',
        html: label,
        iconSize: undefined
      })
    },
    getIconImgSrc(rs: any) {
      let iconImgSrc = ''
      switch (rs.type) {
        case 1:
          iconImgSrc = 'dbs.png'
          break
        case 2:
          iconImgSrc = 'dxs.png'
          break
        default:
          iconImgSrc = 'wsclc.png'
          break
      }
      return new URL(`../assets/icon/${iconImgSrc}`, import.meta.url).href
    }
  },
  wsclcMarker: {
    id: 'wsclcMarker',
    name: '污水处理厂点位',
    needChangeParams: true,
    layerType: 'sanqingdan',
    layerControl: 'markerLayer',
    img: 'mapImage/map-icon-gkdm.png',
    iconImgSrc: [{ path: 'wsclc', name: '污水处理厂' }],
    // iconImgSrc: [{ path: '/legend/dbs.png', name: '地表水监测点' }, { path: '/legend/dxs.png', name: '地下水检测点' },
    // { path: '/legend/wsclc.png', name: '污水处理厂' }, { path: '/legend/zdpwqy.png', name: '重点排污企业' }],
    params: {},
    type: 'get',
    markerList: {},
    markerData: [],
    show: false,
    style: {
      opacity: 1,
      zIndex: 20,
      markers: true,
      className: ''
    },
    serverFunType: (_this: any, msg: any, params: any, callback: any) => {
      _this.layerAll.value[msg.id] && _this.layerAll.value[msg.id].clearLayers()
      !_this.layerAll.value[msg.id] && (_this.layerAll.value[msg.id] = L.layerGroup())
      api('hky.getSewageBuildByParkId', {
        parkId: params.parkId
      }).then((res1) => {
        api('hky.getSewageRunningByParkId', {
          parkId: params.parkId
        }).then((res2) => {
          res1.forEach((v: any) => {
            res2.forEach((j: any) => {
              v.design_process = j.design_process
              v.load_rate = j.load_rate
            })
          })
          msg.markerData = res1
          msg.markerList = {}
          msg.markerData.map((rs: any) => {
            msg.markerList[rs.id] = msg.markerFun(_this, rs, msg)
            _this.layerAll.value[msg.id].addLayer(msg.markerList[rs.id])
          })
          _this.layerAll.value[msg.id].options = msg.style
          msg.show &&
            !_this.map.value.hasLayer(_this.layerAll.value[msg.id]) &&
            _this.layerAll.value[msg.id].addTo(_this.map.value)
        })
      })
    },
    markerFun: (_this: any, rs: any, msg: any) => {
      let marker = L.marker(new L.LatLng(rs.latitude, rs.longitude), {
        icon: L.divIcon({
          className: 'marker-' + msg.id,
          html: `<div title="${rs.facilities}" class="marker-box ${msg.id + '-marker'}">
                <img src="${msg.getIconImgSrc(rs)}" style="width: ${rs.type == 1 ? '20px' : '30px'}">
            </div>`,
          iconAnchor: [15, 25]
        })
      })
      marker.setZIndexOffset(501)
      marker.bindPopup(`
        <div>
            <p>化工园区名称: ${rs.facilities}</p>
            <p>处理工艺: ${rs.workmanship}</p>
            <p>纳管企业(个): ${rs.enterprise_num}</p>
            <p>是否处理镇街生活污水: ${rs.town_sewage}</p>
            <p>设计处理能力(万吨/日): ${rs.design_process}</p>
            <p>运行负荷率(%): ${rs.load_rate}</p>
        </div>
    `)
      marker.on({
        click: (e) => {
          e.target.openPopup()
        }
      })

      return marker
    },
    getIconImgSrc(rs: any) {
      return new URL(`../assets/icon/wsclc.png`, import.meta.url).href
    }
  },
  dbsMarker: {
    id: 'dbsMarker',
    name: '地表水点位',
    needChangeParams: true,
    layerType: 'sanqingdan',
    layerControl: 'markerLayer',
    img: 'mapImage/map-icon-gkdm.png',
    iconImgSrc: [{ path: 'dbs', name: '地表水（水生生物、底泥）监测点' }],
    // iconImgSrc: [{ path: '/legend/dbs.png', name: '地表水监测点' }, { path: '/legend/dxs.png', name: '地下水检测点' },
    // { path: '/legend/wsclc.png', name: '污水处理厂' }, { path: '/legend/zdpwqy.png', name: '重点排污企业' }],
    params: {},
    type: 'get',
    markerList: {},
    markerData: [],
    show: false,
    style: {
      opacity: 1,
      zIndex: 20,
      markers: true,
      className: ''
    },
    serverFunType: (_this: any, msg: any, params: any, callback: any) => {
      _this.layerAll.value[msg.id] && _this.layerAll.value[msg.id].clearLayers()
      !_this.layerAll.value[msg.id] && (_this.layerAll.value[msg.id] = L.layerGroup())
      api('hky.listSurfaceSection', {
        parkId: params.parkId
      }).then((res) => {
        msg.markerData = res.rows
        msg.markerList = {}
        msg.markerData.map((rs: any) => {
          msg.markerList[rs.id] = msg.markerFun(_this, rs, msg)
          _this.layerAll.value[msg.id].addLayer(msg.markerList[rs.id])
        })
        _this.layerAll.value[msg.id].options = msg.style
        msg.show &&
          !_this.map.value.hasLayer(_this.layerAll.value[msg.id]) &&
          _this.layerAll.value[msg.id].addTo(_this.map.value)
      })
    },
    markerFun: (_this: any, rs: any, msg: any) => {
      let marker = L.marker(new L.LatLng(rs.latitude, rs.longitude), {
        icon: L.divIcon({
          className: 'marker-' + msg.id,
          html: `<div title="${rs.parkName}${rs.name}" class="marker-box ${msg.id + '-marker'}">
                <img src="${msg.getIconImgSrc(rs)}" style="width: ${rs.type == 1 ? '20px' : '30px'}">
            </div>`,
          iconAnchor: [15, 25]
        })
      })
      marker.setZIndexOffset(501)
      marker.bindPopup(`
           <div style="display: flex; align-items: center; justify-content: center;flex-direction: column;">
       <p style="font-weight: bold;font-size: 15px;">${rs.parkName}${rs.name}</p>
       <div style="display: flex;justify-content: space-between;">
        <div style="display: flex;justify-content: center;padding: 5px 10px;background: #a8d8e9;cursor: pointer;border-radius: 4px;" onclick="window.dbsButton(${rs.id})">
          地表水
        </div>
         <div style="display: flex;justify-content: center;padding: 5px 10px;margin-left:10px;background: #a8d8e9;cursor: pointer;border-radius: 4px;" onclick="window.ssswButton('${rs.name}')">
          水生生物
        </div>
         <div style="display: flex;justify-content: center;padding: 5px 10px;margin-left:10px;background: #a8d8e9;cursor: pointer;border-radius: 4px;" onclick="window.dnButton(${rs.id})">
          底泥
        </div>
      </div>
    </div>
    `)
      marker.on({
        click: (e) => {
          e.target.openPopup()
        }
      })

      return marker
    },
    getIconImgSrc(rs: any) {
      return new URL(`../assets/icon/dbs.png`, import.meta.url).href
    }
  },
  dxsMarker: {
    id: 'dxsMarker',
    name: '地下水点位',
    needChangeParams: true,
    layerType: 'sanqingdan',
    layerControl: 'markerLayer',
    img: 'mapImage/map-icon-gkdm.png',
    iconImgSrc: [{ path: 'dxs', name: '地下水监测点' }],
    // iconImgSrc: [{ path: '/legend/dbs.png', name: '地表水监测点' }, { path: '/legend/dxs.png', name: '地下水检测点' },
    // { path: '/legend/wsclc.png', name: '污水处理厂' }, { path: '/legend/zdpwqy.png', name: '重点排污企业' }],
    params: {},
    type: 'get',
    markerList: {},
    markerData: [],
    show: false,
    style: {
      opacity: 1,
      zIndex: 20,
      markers: true,
      className: ''
    },
    serverFunType: (_this: any, msg: any, params: any, callback: any) => {
      _this.layerAll.value[msg.id] && _this.layerAll.value[msg.id].clearLayers()
      !_this.layerAll.value[msg.id] && (_this.layerAll.value[msg.id] = L.layerGroup())
      api('hky.listGroundSection', {
        parkId: params.parkId
      }).then((res) => {
        msg.markerData = res.rows
        msg.markerList = {}
        msg.markerData.map((rs: any) => {
          msg.markerList[rs.id] = msg.markerFun(_this, rs, msg)
          _this.layerAll.value[msg.id].addLayer(msg.markerList[rs.id])
        })
        _this.layerAll.value[msg.id].options = msg.style
        msg.show &&
          !_this.map.value.hasLayer(_this.layerAll.value[msg.id]) &&
          _this.layerAll.value[msg.id].addTo(_this.map.value)
      })
    },
    markerFun: (_this: any, rs: any, msg: any) => {
      let marker = L.marker(new L.LatLng(rs.latitude, rs.longitude), {
        icon: L.divIcon({
          className: 'marker-' + msg.id,
          html: `<div title="${rs.name}" class="marker-box ${msg.id + '-marker'}">
                <img src="${msg.getIconImgSrc(rs)}" style="width: ${rs.type == 1 ? '20px' : '30px'}">
            </div>`,
          iconAnchor: [15, 25]
        })
      })
      marker.setZIndexOffset(501)
      marker.on({
        click: (e) => {
          e.target.openPopup()
          const clickStore = useClickStore()
          clickStore.triggerSstPopClick(rs.id)
        }
      })

      return marker
    },
    getIconImgSrc(rs: any) {
      return new URL(`../assets/icon/dxs.png`, import.meta.url).href
    }
  },
  // 预测预报断面点位
  ycybMarker: {
    id: 'ycybMarker',
    name: '预测预报断面',
    needChangeParams: true,
    layerType: 'sanqingdan',
    layerControl: 'markerLayer',
    img: 'mapImage/map-icon-gkdm.png',
    iconImgSrc: [
      { path: 'yilei', name: 'Ⅰ类', label: 'szlb', value: 1 },
      { path: 'jcdm', name: 'Ⅱ类', label: 'szlb', value: 2 },
      { path: 'sanlei', name: 'Ⅲ类', label: 'szlb', value: 3 },
      { path: 'silei', name: 'Ⅳ类', label: 'szlb', value: 4 },
      { path: 'wulei', name: 'Ⅴ类', label: 'szlb', value: 5 },
      { path: 'liewulei', name: '劣Ⅴ类', label: 'szlb', value: 6 },
      { path: 'wyc', name: '未预测', label: 'szlb', value: -1 }
    ],
    params: {},
    type: 'get',
    markerList: {},
    markerData: [],
    show: false,
    style: {
      opacity: 1,
      zIndex: 20,
      markers: true,
      className: ''
    },
    serverFunType: (_this: any, msg: any, params: any, callback: any) => {
      _this.layerAll.value[msg.id] && _this.layerAll.value[msg.id].clearLayers()
      !_this.layerAll.value[msg.id] && (_this.layerAll.value[msg.id] = L.layerGroup())
      const clickStore = useClickStore()
      const ycybTimeValue = clickStore.ycybTimeValue
      api('ycyb.getYcybTotal', {
        time: ycybTimeValue,
        // crtTime: msg.getCurrentUTCDateFormatted()
      }).then((res) => {
        msg.markerData = res.data
        msg.markerList = {}
        msg.markerData.map((rs: any) => {
          msg.markerList[rs.siteId] = msg.markerFun(_this, rs, msg, params)
          _this.layerAll.value[msg.id].addLayer(msg.markerList[rs.siteId])
        })
        _this.layerAll.value[msg.id].options = msg.style
        msg.show &&
          !_this.map.value.hasLayer(_this.layerAll.value[msg.id]) &&
          _this.layerAll.value[msg.id].addTo(_this.map.value)
      })
    },
    markerFun: (_this: any, rs: any, msg: any, params: any) => {
      // 有legendList根据条件隐藏图例
      if (params.legendList) {
        for (const v of params.legendList) {
          if (!v.isShow) {
            for (const j of Object.keys(rs)) {
              if (j === v.label && rs[j] === v.value) {
                return
              }
            }
          }
        }
      }
      let marker = L.marker(new L.LatLng(rs.wd, rs.jd), {
        icon: L.divIcon({
          className: 'marker-' + msg.siteId,
          html: `<div title="${rs.cdmc}" class="marker-box ${msg.siteId + '-marker'}">
                <img src="${msg.getIconImgSrc(rs)}" style="width: ${rs.type == 1 ? '20px' : '25px'}">
            </div>`,
          iconAnchor: [15, 25]
        })
      })
      marker.setZIndexOffset(501)
      marker.on({
        click: (e) => {
          e.target.openPopup()
          const clickStore = useClickStore()
          clickStore.triggerSstPopClick(rs.id)
        }
      })

      return marker
    },
    getIconImgSrc(rs: any) {
      switch (rs.szlb) {
        case 1:
          return new URL(`../assets/icon/yilei.png`, import.meta.url).href
        case 2:
          return new URL(`../assets/icon/jcdm.png`, import.meta.url).href
        case 3:
          return new URL(`../assets/icon/sanlei.png`, import.meta.url).href
        case 4:
          return new URL(`../assets/icon/silei.png`, import.meta.url).href
        case 5:
          return new URL(`../assets/icon/wulei.png`, import.meta.url).href
        case 6:
          return new URL(`../assets/icon/liewulei.png`, import.meta.url).href
        default:
          return new URL(`../assets/icon/wyc.png`, import.meta.url).href
      }
    },
    getCurrentUTCDateFormatted() {
      const today = new Date()
      const year = today.getUTCFullYear()
      const month = String(today.getUTCMonth() + 1).padStart(2, '0')
      const day = String(today.getUTCDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }
  }
}
export default _mapMsg
