import Cookies from 'js-cookie'
const TokenKey = 'chat'

export function getToken(token?: any) {
  !token && (token = TokenKey)
  return Cookies.get(token)
}

export function setToken(token: any, cookieName: any) {
  !cookieName && (cookieName = TokenKey)
  var millisecond = new Date().getTime();
  var expiresTime = new Date(millisecond + 60 * 1000 * 60 * 6);
  console.log(cookieName)
  console.log(token)
  // localStorage.setItem(cookieName, token)
  return Cookies.set(cookieName, token)
}

export function removeToken(token?: any) {
  return Cookies.remove(token || TokenKey)
}

