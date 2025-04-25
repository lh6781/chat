export function deepMergeObjects(obj1: any, obj2: any): any {
  // 如果obj1或obj2不是对象，则直接返回obj2
  if (typeof obj1 !== 'object' || obj1 === null || typeof obj2 !== 'object' || obj2 === null) {
    return obj2
  }

  // 如果obj1和obj2都是数组，则处理数组的合并
  if (Array.isArray(obj1) && Array.isArray(obj2)) {
    return obj2.map((item, index) => {
      if (index < obj1.length) {
        return deepMergeObjects(obj1[index], item)
      }
      return item
    })
  }

  // 创建一个新的对象来存储合并结果
  const merged: any = { ...obj1 }

  // 合并obj2中的键值对
  for (const key in obj2) {
    // eslint-disable-next-line no-prototype-builtins
    if (obj2.hasOwnProperty(key)) {
      merged[key] = deepMergeObjects(obj1[key], obj2[key])
    }
  }

  return merged
}

export function convertToBeijingDate(
  utcDateString: any,
  includeDate: boolean = true, // 控制是否包含日期
  includeHours: boolean = false, // 控制是否包含小时
  includeSeconds: boolean = false, // 控制是否包含秒
  includeYearMonth: boolean = false // 只显示日期
) {
  const utcDate = new Date(utcDateString)
  const beijingDate = new Date(utcDateString)

  const year = beijingDate.getFullYear()
  const month = String(beijingDate.getMonth() + 1).padStart(2, '0')
  const day = String(beijingDate.getDate()).padStart(2, '0')

  if (includeYearMonth) {
    return `${year}-${month}`
  }

  if (includeDate) {
    const datePart = `${year}-${month}-${day}`
    if (includeHours) {
      const hours = String(beijingDate.getHours()).padStart(2, '0')
      const minutes = String(beijingDate.getMinutes()).padStart(2, '0')
      if (includeSeconds) {
        const seconds = String(beijingDate.getSeconds()).padStart(2, '0')
        return `${datePart} ${hours}:${minutes}:${seconds}`
      } else {
        return `${datePart} ${hours}:${minutes}`
      }
    } else {
      return datePart
    }
  } else {
    if (includeHours) {
      const hours = String(beijingDate.getHours()).padStart(2, '0')
      const minutes = String(beijingDate.getMinutes()).padStart(2, '0')
      if (includeSeconds) {
        const seconds = String(beijingDate.getSeconds()).padStart(2, '0')
        return `${hours}:${minutes}:${seconds}`
      } else {
        return `${hours}:${minutes}`
      }
    } else {
      return ''
    }
  }
}
export function transformWaterLevel(level: any) {
  let temp = 'Ⅰ类'
  switch (level) {
    case '1':
    case 1:
      temp = 'Ⅰ类'
      break
    case '2':
    case 2:
      temp = 'Ⅱ类'
      break
    case '3':
    case 3:
      temp = 'Ⅲ类'
      break
    case '4':
    case 4:
      temp = 'Ⅳ类'
      break
    case '5':
    case 5:
      temp = 'Ⅴ类'
      break
    case '6':
    case 6:
      temp = '劣Ⅴ类'
      break
    default:
      temp = ''
  }
  return temp
}

export function convertRiverData_paths(river: any) {
  let riverBaseWidth = 2
  let pathArr: any = []
  river.map((rs: any, i: any) => {
    let riverMC = rs.attributes.MC
    rs.attributes.HLKD =
      riverMC == '嘉陵江' || riverMC == '乌江'
        ? riverBaseWidth * 1.5
        : riverMC == '长江'
          ? riverBaseWidth * 2
          : riverBaseWidth
    if (typeof rs.geometry.paths[0][0] == 'object') {
      rs.geometry.paths.map((r: any) => {
        pathArr.push(getLine(r, rs))
      })
    } else {
      pathArr.push(getLine(rs.geometry.paths, rs))
    }
    function getLine(code: any, rs: any) {
      return {
        coords: code,
        lineStyle: {
          width: rs.attributes.HLKD + 1 // 河流宽度
        },
        effect: {
          symbolSize: rs.attributes.HLKD // < 3 ? 2 : rs.attributes.HLKD, // 河流宽度
        },
        name: rs.attributes.MC
      }
    }
  })
  return pathArr
}
