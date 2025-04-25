import L from 'leaflet'
import axios from 'axios'
import mapConfig from './mapConfig'
let that: any = ''
let token = 'd3d10e7cdebaef9ca368bf7d930bad1a'
import { useClickStore } from '@/stores/eventStore'
export default {
  initMap(_this: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const clickStore = useClickStore()
      try {
        that = _this
        _this.map.value = L.map('map', {
          zoomControl: false,
          doubleClickZoom: false,
          attributionControl: false,
          preferCanvas: true,
          crs: L.CRS.EPSG4326,
          center: _this.mapMsg.center,
          zoom: _this.mapMsg.zoom,
          minZoom: _this.mapMsg.minZoom || 3,
          maxZoom: _this.mapMsg.maxZoom || 18
        })

        let mapPane = _this.map.value.createPane('mapPane')
        mapPane.style.zIndex = '1000'
        this.getBaseLayer(_this)
        _this.map.value.whenReady(() => {
          _this.map.value.on('click', (e: any) => {
            console.log('经纬度', e.latlng)
            clickStore.triggerYcybMapClick(e.latlng)
          })
          resolve(_this.map.value)
        })
      } catch (error) {
        reject(error)
      }
    })
  },
  returnThis() {
    return that
  },
  mapFlyTo(lat: any, lng: any, sf?: any, _this?: any) {
    !_this && (_this = that)
    _this.map.value.flyTo(L.latLng(lat, lng), sf)
  },
  resetStyle(layerKey: string, fillColor: string, borderColor: string, _this?: any) {
    if (!_this) _this = that
    const layer: any = _this.layerAll.value[layerKey]
    if (layer) {
      layer?.setStyle((feature: any) => {
        return {
          // fillColor: fillColor,  // 填充颜色
          // weight: 2,
          // opacity: 1,
          color: borderColor, // 边框颜色
          fillOpacity: 0
        }
      })
    }
  },
  showLayer(_this: any, layerId: any, hasNewParams?: any, callback?: any, otherThis?: any) {
    !_this && (_this = that)
    let mapServers = mapConfig.mapServers,
      markers = mapConfig.markers,
      item = mapServers[layerId] || markers[layerId]
    mapServers[layerId] && (mapServers[layerId].show = true)
    markers[layerId] && (markers[layerId].show = true)
    if (!_this.layerAll[layerId] || hasNewParams) {
      this.addLayer(
        _this,
        mapServers[layerId] || markers[layerId],
        hasNewParams || _this.mapMsg.params,
        callback,
        otherThis
      )
    } else {
      _this.layerAll[layerId].addTo(_this.map)
    }
  },
  addLayer(_this: any, msg: any, params?: any, callback?: any, otherThis?: any) {
    // 加入Control中
    // this.getControl(_this, msg);
    // 没有显示默认不加载
    if (msg && !msg.show) {
      return
    }
    // 加入图标
    if (msg.id !== 'publicDot' && msg.iconImgSrc) {
      this.getMapIcon(_this, msg, params)
    }
    if (typeof msg.serverFunType == 'string') {
      if (msg.serverFunType == 'tiledMapLayer') {
        _this.layerAll.value[msg.id] = L.tileLayer(msg.url, msg.style)
        msg.show && _this.layerAll.value[msg.id].addTo(_this.map.value)
      } else if (msg.serverFunType == 'wmsMapLayer') {
        _this.layerAll.value[msg.id] = L.tileLayer.wms(msg.url, msg.style)
        msg.show && _this.layerAll.value[msg.id].addTo(_this.map.value)
      }
      msg.show && _this.layerAll.value[msg.id].addTo(_this.map.value)
    } else if (typeof msg.serverFunType == 'function') {
      msg.serverFunType(_this, msg, params, callback, otherThis)
    }
  },
  getBaseLayer(_this: any) {
    !_this && (_this = that)
    if (!_this) {
      return false
    }
    let mapMsg = _this.mapMsg
    let mapServers = mapConfig.mapServers
    let markers = mapConfig.markers
    for (let a in mapServers) {
      // 是否是基础层
      if (
        (mapServers[a] && mapServers[a].layerType == 'base') ||
        mapServers[a].layerType == mapMsg.layerType ||
        (mapMsg.showLayer && mapMsg.showLayer[a] != undefined)
      ) {
        let msg = mapServers[a]
        mapMsg.showLayer && mapMsg.showLayer[a] != undefined && (msg.show = mapMsg.showLayer[a])
        this.addLayer(_this, msg, _this.mapMsg.params)
      }
    }
    for (let b in markers) {
      // 是否是基础层
      if (
        (markers[b] && markers[b].layerType == 'base') ||
        markers[b].layerType == mapMsg.layerType ||
        (mapMsg.showLayer && mapMsg.showLayer[b] != undefined)
      ) {
        let msg = markers[b]
        mapMsg.showLayer && mapMsg.showLayer[b] != undefined && (msg.show = mapMsg.showLayer[b])
        this.addLayer(_this, msg, _this.mapMsg.params)
      }
    }
  },
  // 关闭图层
  hideLayer(_this: any, layerId: any, isChange?: any) {
    !_this && (_this = that)
    let mapServers = mapConfig.mapServers,
      markers = mapConfig.markers,
      item = mapServers[layerId] || markers[layerId]
    mapServers[layerId] && (mapServers[layerId].show = false)
    markers[layerId] && (markers[layerId].show = false)
    _this.layerAll.value[layerId] && _this.map.value.removeLayer(_this.layerAll.value[layerId])
    item && this.removeMapIcon('', item, isChange)
  },
  // 设置图例
  getMapIcon(_this: any, msg: any, params?: any) {
    if (params?.isChange) return
    !_this && (_this = that)
    this.removeMapIcon(_this, msg)
    typeof msg.iconImgSrc == 'string' &&
      _this.legendList.value.push({ name: msg.name, path: msg.iconImgSrc, id: msg.id })
    typeof msg.iconImgSrc == 'object' &&
      msg.iconImgSrc.map((rs: any) => {
        _this.legendList.value.push({
          name: rs.name,
          path: rs.path,
          id: msg.id,
          width: rs.width,
          height: rs.height,
          isShow: true,
          label: rs.label,
          value: rs.value
        })
      })
  },
  // 删除图例 isCHange 控制图例显示隐藏
  removeMapIcon(_this: any, msg: any, isChange?: any) {
    !_this && (_this = that)
    if (!_this.legendList.value.length) {
      return
    }
    if (isChange) {
      return
    } else {
      _this.legendList.value = _this.legendList.value.filter((rs: any) => {
        return rs.id != msg.id
      })
    }
  },
  // 监控地图层级
  listenMapZoom(zoom: any, mapConfig: any, _this: any) {
    for (let i in mapConfig.markers) {
      let item = mapConfig.markers[i]
      item.listenMapZoom &&
        _this.layerAll[item.id] &&
        _this.map.hasLayer(_this.layerAll[item.id]) &&
        item.listenMapZoom(zoom, mapConfig, _this, item)
    }
    for (let i in mapConfig.mapServers) {
      let item = mapConfig.mapServers[i]
      item.listenMapZoom && item.listenMapZoom(zoom, mapConfig, _this, item)
    }
  }
}
