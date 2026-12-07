import { defineConfig } from 'vite';

// 相对路径打包，方便直接丢到任意静态目录或子路径下部署
export default defineConfig({
  base: './'
});
