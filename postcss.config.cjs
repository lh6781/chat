module.exports = {
  plugins: {
    "postcss-pxtorem": {
      rootValue: 100, // 根字体大小，对应你JS里设置的html font-size
      propList: ["*"], // 需要转换的属性，['*']表示所有属性都转换
      // selectorBlackList: ['ignore'], // 忽略转换的类名，比如带ignore的类不会转
      // minPixelValue: 2, // 小于等于 2px 不转换
    },
  },
};
