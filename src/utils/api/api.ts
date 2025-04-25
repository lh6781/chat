import request from './request'
import apiList from './apiList'

export default async function api(url: any, data = {}, urlData = '') {
  let apiConfig: any = getApiObj(url);
  apiConfig.url = apiConfig.url.replace(' ', '')
  return request({
    url: apiConfig.url,
    method: apiConfig.method,
    params: data,
    type: apiConfig.type,
    loading: apiConfig.loading,
    headers: apiConfig.headers,
    urlParams: urlData,
  })
}

function getApiObj(url: any) {
  let apiArray = url.split(".");
  let api: any = apiList;
  apiArray.forEach((v: any) => {
    api = api[v];
  });
  return api;
}
