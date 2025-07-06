import JSEncrypt from 'jsencrypt'

/**
 * 加密
 *
 * @param value 明文数据
 * @returns 密文
 */
export default (value: string) => {
  const jsencrypt = new JSEncrypt()
  jsencrypt.setPublicKey(import.meta.env.VITE_APP_RSA_PUBLIC_KEY)

  return jsencrypt.encrypt(value)
}
