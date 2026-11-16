import { resolve } from 'path';
import { generateApi } from 'swagger-typescript-api';

await generateApi({
  fileName: 'Api.ts',
  output: resolve(process.cwd(), './src/api'),
  url: 'http://localhost:3000/api-json',
  httpClientType: 'axios',
  moduleNameIndex: 1,
  hooks: {
    onFormatRouteName: (routeInfo, templateRouteName) =>
      routeInfo.operationId?.split('_').pop() ?? templateRouteName,
  },
});
