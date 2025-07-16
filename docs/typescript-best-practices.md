# TypeScript 5.8 最佳实践指南

## 版本信息
- **TypeScript**: 5.8.3
- **发布时间**: 2024年
- **主要更新**: 类型安全增强、性能优化、新语法特性

---

## 1. TypeScript 5.8 新特性

### 1.1 增强的严格模式

TypeScript 5.8 引入了更严格的类型检查：

```typescript
// 更严格的DOM类型定义
interface CustomElement extends HTMLElement {
  customProperty: string;
}

// 改进的事件类型推断
function handleEvent(event: Event) {
  // TypeScript 5.8 提供更准确的事件类型推断
  if (event.target instanceof HTMLInputElement) {
    // 现在TypeScript能更好地推断target的类型
    console.log(event.target.value);
  }
}

// 保留的计算属性名
const dynamicKey = 'userId';
const userObject = {
  [dynamicKey]: '12345', // TypeScript 5.8 保留计算属性名
  name: 'John Doe'
};

type UserKeys = keyof typeof userObject; // 'userId' | 'name'
```

### 1.2 改进的类型推断

```typescript
// 更精确的函数重载推断
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

function fetchData(url: string): Promise<ApiResponse<unknown>>;
function fetchData<T>(url: string, validator: (data: unknown) => data is T): Promise<ApiResponse<T>>;
function fetchData<T>(
  url: string, 
  validator?: (data: unknown) => data is T
): Promise<ApiResponse<T | unknown>> {
  // 实现细节
  return fetch(url)
    .then(res => res.json())
    .then(data => {
      if (validator && validator(data)) {
        return { data, status: 200, message: 'Success' };
      }
      return { data, status: 200, message: 'Success' };
    });
}

// 使用示例
interface User {
  id: string;
  email: string;
  name: string;
}

const isUser = (data: unknown): data is User => {
  return typeof data === 'object' && 
         data !== null && 
         'id' in data && 
         'email' in data && 
         'name' in data;
};

// TypeScript 5.8 能更好地推断返回类型
const userResponse = await fetchData('/api/users/1', isUser);
// userResponse.data 的类型被正确推断为 User
```

---

## 2. 严格模式配置

### 2.1 完整的tsconfig.json配置

```json
{
  "compilerOptions": {
    // 编译目标和模块系统
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022", "DOM"],
    "moduleResolution": "node",
    
    // 严格类型检查选项
    "strict": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "noImplicitThis": true,
    "noImplicitOverride": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true,
    "noPropertyAccessFromIndexSignature": true,
    
    // 额外的类型检查
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitUseStrict": false,
    "allowUnusedLabels": false,
    "allowUnreachableCode": false,
    
    // 装饰器支持
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    
    // 输出配置
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "removeComments": true,
    "importHelpers": true,
    
    // 模块解析
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    
    // 路径映射
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@shared/*": ["../shared/src/*"],
      "@utils/*": ["src/utils/*"],
      "@types/*": ["src/types/*"]
    },
    
    // 增量编译
    "incremental": true,
    "tsBuildInfoFile": "./dist/.tsbuildinfo"
  },
  "include": [
    "src/**/*",
    "test/**/*"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "**/*.spec.ts",
    "**/*.test.ts"
  ],
  "ts-node": {
    "require": ["tsconfig-paths/register"]
  }
}
```

### 2.2 项目特定配置

```json
// tsconfig.build.json - 构建配置
{
  "extends": "./tsconfig.json",
  "exclude": [
    "node_modules",
    "dist",
    "test",
    "**/*.spec.ts",
    "**/*.test.ts",
    "**/*.e2e-spec.ts"
  ]
}

// tsconfig.test.json - 测试配置
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "types": ["jest", "node", "supertest"],
    "noEmit": true
  },
  "include": [
    "src/**/*",
    "test/**/*",
    "**/*.spec.ts",
    "**/*.test.ts",
    "**/*.e2e-spec.ts"
  ]
}
```

---

## 3. 类型安全最佳实践

### 3.1 避免any，使用unknown

```typescript
// ❌ 避免使用any
function processApiResponse(response: any) {
  return response.data.users[0].name; // 运行时可能出错
}

// ✅ 使用unknown并进行类型守卫
function processApiResponse(response: unknown): string {
  if (isValidApiResponse(response)) {
    return response.data.users[0].name;
  }
  throw new Error('Invalid API response format');
}

// 类型守卫函数
function isValidApiResponse(value: unknown): value is {
  data: { users: Array<{ name: string }> }
} {
  return typeof value === 'object' &&
         value !== null &&
         'data' in value &&
         typeof (value as any).data === 'object' &&
         'users' in (value as any).data &&
         Array.isArray((value as any).data.users) &&
         (value as any).data.users.length > 0 &&
         typeof (value as any).data.users[0].name === 'string';
}

// 使用zod进行运行时验证
import { z } from 'zod';

const ApiResponseSchema = z.object({
  data: z.object({
    users: z.array(z.object({
      id: z.string(),
      name: z.string(),
      email: z.string().email(),
    }))
  }),
  status: z.number(),
  message: z.string(),
});

type ApiResponse = z.infer<typeof ApiResponseSchema>;

function processValidatedResponse(response: unknown): string {
  const validatedResponse = ApiResponseSchema.parse(response);
  return validatedResponse.data.users[0].name;
}
```

### 3.2 使用satisfies操作符

```typescript
// 类型定义
interface UserConfig {
  theme: 'light' | 'dark';
  language: 'en' | 'zh' | 'es';
  notifications: boolean;
  features: string[];
}

interface AdminConfig extends UserConfig {
  adminLevel: 'basic' | 'advanced' | 'super';
  permissions: string[];
}

// 使用satisfies确保类型安全同时保留额外属性
const userConfig = {
  theme: 'dark',
  language: 'zh',
  notifications: true,
  features: ['dashboard', 'profile'],
  // 额外属性仍然可访问
  customSetting: 'value',
  debugMode: true,
} satisfies UserConfig;

// 现在可以访问额外属性
console.log(userConfig.customSetting); // ✅ 类型安全
console.log(userConfig.debugMode); // ✅ 类型安全

// 复杂的satisfies用例
interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  handler: (req: any) => Promise<any>;
}

const apiRoutes = {
  getUsers: {
    method: 'GET',
    path: '/users',
    handler: async (req) => ({ users: [] }),
    // 额外的路由配置
    cache: true,
    rateLimit: 100,
  },
  createUser: {
    method: 'POST',
    path: '/users',
    handler: async (req) => ({ user: req.body }),
    validation: true,
    middleware: ['auth', 'validation'],
  },
} satisfies Record<string, ApiEndpoint>;

// 类型安全地访问额外属性
if (apiRoutes.getUsers.cache) {
  // 设置缓存
}
```

### 3.3 模板字面量类型

```typescript
// 动态字符串类型
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
type ApiVersion = 'v1' | 'v2' | 'v3';
type ResourceType = 'users' | 'posts' | 'comments';

// 创建API路由类型
type ApiRoute<
  Method extends HttpMethod = HttpMethod,
  Version extends ApiVersion = ApiVersion,
  Resource extends ResourceType = ResourceType
> = `${Method} /api/${Version}/${Resource}`;

// 使用示例
type UserRoutes = 
  | ApiRoute<'GET', 'v1', 'users'>     // "GET /api/v1/users"
  | ApiRoute<'POST', 'v1', 'users'>    // "POST /api/v1/users"
  | ApiRoute<'PUT', 'v1', 'users'>     // "PUT /api/v1/users"
  | ApiRoute<'DELETE', 'v1', 'users'>; // "DELETE /api/v1/users"

// 路由处理器映射
type RouteHandlers = {
  [K in UserRoutes]: (req: Request, res: Response) => Promise<void>;
};

const routeHandlers: RouteHandlers = {
  'GET /api/v1/users': async (req, res) => {
    // 获取用户列表
  },
  'POST /api/v1/users': async (req, res) => {
    // 创建用户
  },
  'PUT /api/v1/users': async (req, res) => {
    // 更新用户
  },
  'DELETE /api/v1/users': async (req, res) => {
    // 删除用户
  },
};

// 事件名称类型
type EventType = 'click' | 'hover' | 'focus' | 'blur';
type ElementType = 'button' | 'input' | 'div' | 'span';

type EventHandlerName<
  Event extends EventType,
  Element extends ElementType
> = `on${Capitalize<Event>}${Capitalize<Element>}`;

// 生成事件处理器类型
type ButtonEventHandlers = {
  [K in EventHandlerName<EventType, 'button'>]: (event: Event) => void;
};

const buttonHandlers: ButtonEventHandlers = {
  onClickButton: (event) => console.log('Button clicked'),
  onHoverButton: (event) => console.log('Button hovered'),
  onFocusButton: (event) => console.log('Button focused'),
  onBlurButton: (event) => console.log('Button blurred'),
};
```

### 3.4 高级工具类型

```typescript
// 深度只读类型
type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

interface User {
  id: string;
  profile: {
    name: string;
    settings: {
      theme: string;
      notifications: boolean;
    };
  };
  posts: Array<{
    id: string;
    title: string;
  }>;
}

type ReadonlyUser = DeepReadonly<User>;
// 所有属性都变为只读，包括嵌套对象

// 深度部分类型
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

type UpdateUserDto = DeepPartial<User>;
// 所有属性都变为可选，包括嵌套对象

// 条件类型工具
type NonNullable<T> = T extends null | undefined ? never : T;

type ExtractArrayType<T> = T extends (infer U)[] ? U : never;

type FunctionReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// 使用示例
type StringArray = string[];
type StringType = ExtractArrayType<StringArray>; // string

async function fetchUserData(): Promise<User> {
  // 实现
  return {} as User;
}

type UserData = FunctionReturnType<typeof fetchUserData>; // Promise<User>

// 键值映射类型
type KeyValuePairs<T> = {
  [K in keyof T]: {
    key: K;
    value: T[K];
  };
}[keyof T];

type UserPairs = KeyValuePairs<User>;
// { key: 'id', value: string } | { key: 'profile', value: { ... } } | ...

// 排除特定类型的键
type ExcludeKeys<T, U> = {
  [K in keyof T]: T[K] extends U ? never : K;
}[keyof T];

type NonFunctionKeys<T> = ExcludeKeys<T, Function>;

interface ApiService {
  baseUrl: string;
  timeout: number;
  get: (url: string) => Promise<any>;
  post: (url: string, data: any) => Promise<any>;
}

type ConfigKeys = NonFunctionKeys<ApiService>; // 'baseUrl' | 'timeout'
```

---

## 4. 装饰器和元数据

### 4.1 类装饰器

```typescript
// 自动注册装饰器
function AutoRegister(name: string) {
  return function <T extends { new (...args: any[]): {} }>(constructor: T) {
    // 注册类到全局容器
    GlobalContainer.register(name, constructor);
    
    return class extends constructor {
      readonly registeredName = name;
      readonly registeredAt = new Date();
    };
  };
}

@AutoRegister('UserService')
class UserService {
  constructor(private userRepository: UserRepository) {}
  
  async createUser(data: CreateUserDto): Promise<User> {
    // 实现
    return {} as User;
  }
}

// 验证装饰器
function ValidateConstructor(validationSchema: any) {
  return function <T extends { new (...args: any[]): {} }>(constructor: T) {
    return class extends constructor {
      constructor(...args: any[]) {
        // 验证构造函数参数
        const result = validationSchema.safeParse(args[0]);
        if (!result.success) {
          throw new Error(`Validation failed: ${result.error.message}`);
        }
        super(...args);
      }
    };
  };
}
```

### 4.2 方法装饰器

```typescript
// 缓存装饰器
function Cache(ttl: number = 3600) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;
    const cache = new Map<string, { data: any; expiry: number }>();

    descriptor.value = async function (...args: any[]) {
      const cacheKey = `${propertyKey}:${JSON.stringify(args)}`;
      const cached = cache.get(cacheKey);
      
      if (cached && Date.now() < cached.expiry) {
        return cached.data;
      }

      const result = await originalMethod.apply(this, args);
      cache.set(cacheKey, {
        data: result,
        expiry: Date.now() + ttl * 1000,
      });

      return result;
    };

    return descriptor;
  };
}

// 重试装饰器
function Retry(maxRetries: number = 3, delay: number = 1000) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      let lastError: Error;
      
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          return await originalMethod.apply(this, args);
        } catch (error) {
          lastError = error as Error;
          
          if (attempt === maxRetries) {
            throw error;
          }
          
          await new Promise(resolve => setTimeout(resolve, delay * attempt));
        }
      }
      
      throw lastError!;
    };

    return descriptor;
  };
}

// 使用示例
class ApiService {
  @Cache(1800) // 30分钟缓存
  @Retry(3, 2000) // 重试3次，延迟2秒
  async fetchUserData(userId: string): Promise<User> {
    const response = await fetch(`/api/users/${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch user: ${response.statusText}`);
    }
    return response.json();
  }
}
```

### 4.3 参数装饰器

```typescript
// 验证参数装饰器
function ValidateParam(validator: (value: any) => boolean, message?: string) {
  return function (target: any, propertyKey: string, parameterIndex: number) {
    const existingMetadata = Reflect.getMetadata('validate:params', target, propertyKey) || [];
    existingMetadata.push({
      index: parameterIndex,
      validator,
      message: message || `Invalid parameter at index ${parameterIndex}`,
    });
    Reflect.defineMetadata('validate:params', existingMetadata, target, propertyKey);
  };
}

// 方法装饰器来处理验证
function ValidateParams(
  target: any,
  propertyKey: string,
  descriptor: PropertyDescriptor
) {
  const originalMethod = descriptor.value;
  
  descriptor.value = function (...args: any[]) {
    const validations = Reflect.getMetadata('validate:params', target, propertyKey) || [];
    
    for (const validation of validations) {
      const value = args[validation.index];
      if (!validation.validator(value)) {
        throw new Error(validation.message);
      }
    }
    
    return originalMethod.apply(this, args);
  };
  
  return descriptor;
}

// 使用示例
class UserService {
  @ValidateParams
  async createUser(
    @ValidateParam(
      (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
      'Invalid email format'
    )
    email: string,
    
    @ValidateParam(
      (password: string) => password.length >= 8,
      'Password must be at least 8 characters'
    )
    password: string
  ): Promise<User> {
    // 实现
    return {} as User;
  }
}
```

---

## 5. 高级类型技巧

### 5.1 品牌类型(Branded Types)

```typescript
// 创建品牌类型确保类型安全
declare const __brand: unique symbol;
type Brand<T, TBrand extends string> = T & { [__brand]: TBrand };

// 定义品牌类型
type UserId = Brand<string, 'UserId'>;
type Email = Brand<string, 'Email'>;
type Password = Brand<string, 'Password'>;

// 类型守卫函数
function isValidEmail(value: string): value is Email {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidUserId(value: string): value is UserId {
  return /^[a-zA-Z0-9-]{36}$/.test(value); // UUID格式
}

function createPassword(value: string): Password {
  if (value.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }
  return value as Password;
}

// 使用品牌类型
class UserService {
  async findById(id: UserId): Promise<User | null> {
    // 只接受 UserId 类型，防止传入错误的字符串
    return this.userRepository.findOne({ where: { id } });
  }

  async updateEmail(userId: UserId, email: Email): Promise<void> {
    // 类型安全：确保传入的是验证过的email
    await this.userRepository.update(userId, { email });
  }
}

// 使用示例
const userIdString = "550e8400-e29b-41d4-a716-446655440000";
const emailString = "user@example.com";

// 需要先验证类型
if (isValidUserId(userIdString) && isValidEmail(emailString)) {
  await userService.findById(userIdString); // userIdString 现在是 UserId 类型
  await userService.updateEmail(userIdString, emailString); // 类型安全
}
```

### 5.2 映射类型高级用法

```typescript
// 创建响应式状态类型
type ReactiveState<T> = {
  readonly [K in keyof T as `${string & K}State`]: {
    value: T[K];
    loading: boolean;
    error: string | null;
    setValue: (value: T[K]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
  };
};

interface UserForm {
  email: string;
  firstName: string;
  lastName: string;
  age: number;
}

type UserFormState = ReactiveState<UserForm>;
// 生成:
// {
//   emailState: { value: string; loading: boolean; error: string | null; ... },
//   firstNameState: { value: string; loading: boolean; error: string | null; ... },
//   lastNameState: { value: string; loading: boolean; error: string | null; ... },
//   ageState: { value: number; loading: boolean; error: string | null; ... }
// }

// 创建API端点类型
type ApiEndpoints<T> = {
  [K in keyof T as `${string & K}Api`]: {
    get: () => Promise<T[K]>;
    post: (data: T[K]) => Promise<T[K]>;
    put: (id: string, data: Partial<T[K]>) => Promise<T[K]>;
    delete: (id: string) => Promise<void>;
  };
};

interface Resources {
  user: User;
  post: Post;
  comment: Comment;
}

type ResourceApis = ApiEndpoints<Resources>;
// 生成完整的API接口类型

// 条件映射类型
type OptionalKeys<T> = {
  [K in keyof T]-?: {} extends Pick<T, K> ? K : never;
}[keyof T];

type RequiredKeys<T> = {
  [K in keyof T]-?: {} extends Pick<T, K> ? never : K;
}[keyof T];

type PartialByKeys<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

type RequiredByKeys<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

// 使用示例
interface CreateUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  age?: number;
  avatar?: string;
}

type UpdateUserDto = PartialByKeys<CreateUserDto, 'email' | 'password'>;
// email 和 password 变为可选，其他保持原样
```

### 5.3 递归类型

```typescript
// 深度嵌套对象类型
type DeepNested<T, K extends keyof T = keyof T> = {
  [P in K]: T[P] extends object 
    ? DeepNested<T[P]> & T[P]
    : T[P];
};

// JSON类型定义
type JSONValue = 
  | string 
  | number 
  | boolean 
  | null 
  | JSONObject 
  | JSONArray;

interface JSONObject {
  [key: string]: JSONValue;
}

interface JSONArray extends Array<JSONValue> {}

// 路径类型生成
type PathsToStringProps<T> = T extends string
  ? []
  : {
      [K in Extract<keyof T, string>]: [K, ...PathsToStringProps<T[K]>];
    }[Extract<keyof T, string>];

type Join<T extends string[], D extends string> = T extends readonly [
  infer F,
  ...infer R
]
  ? F extends string
    ? R extends readonly string[]
      ? R["length"] extends 0
        ? F
        : `${F}${D}${Join<R, D>}`
      : never
    : never
  : "";

type Paths<T> = Join<PathsToStringProps<T>, ".">;

// 使用示例
interface NestedUser {
  profile: {
    personal: {
      name: string;
      age: number;
    };
    professional: {
      title: string;
      company: string;
    };
  };
  settings: {
    theme: string;
    notifications: boolean;
  };
}

type UserPaths = Paths<NestedUser>;
// "profile.personal.name" | "profile.personal.age" | 
// "profile.professional.title" | "profile.professional.company" |
// "settings.theme" | "settings.notifications"

// 安全的属性访问
function getNestedProperty<T, P extends Paths<T>>(
  obj: T,
  path: P
): any {
  return path.split('.').reduce((current, key) => current?.[key], obj as any);
}

const user: NestedUser = {
  profile: {
    personal: { name: 'John', age: 30 },
    professional: { title: 'Developer', company: 'Tech Corp' }
  },
  settings: { theme: 'dark', notifications: true }
};

const name = getNestedProperty(user, 'profile.personal.name'); // 类型安全
```

---

## 6. 性能优化

### 6.1 编译性能优化

```typescript
// 使用类型断言减少类型计算
interface ExpensiveType {
  // 复杂的类型定义
  [key: string]: any;
}

// ❌ 避免复杂的类型计算
type ComplexMappedType<T> = {
  [K in keyof T]: T[K] extends Function 
    ? T[K] 
    : T[K] extends object 
      ? ComplexMappedType<T[K]> 
      : T[K];
};

// ✅ 使用简单的类型断言
function processData(data: unknown): ExpensiveType {
  return data as ExpensiveType;
}

// 延迟类型计算
type LazyType<T> = T extends infer U ? U : never;

// 使用接口而不是类型别名（在某些情况下性能更好）
interface FastInterface {
  id: string;
  name: string;
  data: Record<string, any>;
}

// 而不是
type SlowType = {
  id: string;
  name: string;
  data: Record<string, any>;
};
```

### 6.2 运行时性能优化

```typescript
// 使用const断言减少对象创建
const API_ENDPOINTS = {
  USERS: '/api/users',
  POSTS: '/api/posts',
  COMMENTS: '/api/comments',
} as const;

type ApiEndpoint = typeof API_ENDPOINTS[keyof typeof API_ENDPOINTS];

// 优化枚举使用
const enum HttpStatus {
  OK = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  NOT_FOUND = 404,
  INTERNAL_SERVER_ERROR = 500,
}

// 编译后会被内联，没有运行时开销
function handleResponse(status: HttpStatus) {
  switch (status) {
    case HttpStatus.OK:
      return 'Success';
    case HttpStatus.NOT_FOUND:
      return 'Not found';
    default:
      return 'Error';
  }
}

// 使用只读数组提高性能
function processItems(items: readonly string[]): readonly string[] {
  // TypeScript知道items不会被修改，可以进行优化
  return items.filter(item => item.length > 0);
}

// 泛型约束优化
interface Identifiable {
  id: string;
}

function findById<T extends Identifiable>(
  items: readonly T[],
  id: string
): T | undefined {
  // 类型约束帮助TypeScript进行更好的优化
  return items.find(item => item.id === id);
}
```

---

## 7. 项目配置最佳实践

### 7.1 模块解析配置

```json
{
  "compilerOptions": {
    "moduleResolution": "node",
    "baseUrl": ".",
    "paths": {
      // 核心模块路径
      "@/*": ["src/*"],
      "@/components/*": ["src/components/*"],
      "@/services/*": ["src/services/*"],
      "@/utils/*": ["src/utils/*"],
      "@/types/*": ["src/types/*"],
      
      // 共享模块路径
      "@shared/*": ["../shared/src/*"],
      "@shared/types/*": ["../shared/src/types/*"],
      "@shared/utils/*": ["../shared/src/utils/*"],
      
      // 测试工具路径
      "@test/*": ["test/*"],
      "@test/utils/*": ["test/utils/*"],
      "@test/fixtures/*": ["test/fixtures/*"]
    },
    
    // 类型查找路径
    "typeRoots": [
      "node_modules/@types",
      "src/types",
      "../shared/src/types"
    ],
    
    // 模块查找路径
    "resolveJsonModule": true,
    "allowJs": false
  }
}
```

### 7.2 构建配置

```json
// package.json scripts
{
  "scripts": {
    "build": "tsc -p tsconfig.build.json",
    "build:watch": "tsc -p tsconfig.build.json --watch",
    "type-check": "tsc --noEmit",
    "type-check:watch": "tsc --noEmit --watch",
    "clean": "rimraf dist",
    "prebuild": "npm run clean && npm run type-check"
  }
}
```

### 7.3 开发工具配置

```json
// .vscode/settings.json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "typescript.preferences.includePackageJsonAutoImports": "off",
  "typescript.suggest.autoImports": true,
  "typescript.updateImportsOnFileMove.enabled": "always",
  "editor.codeActionsOnSave": {
    "source.organizeImports": true,
    "source.fixAll.eslint": true
  },
  "eslint.validate": [
    "typescript"
  ]
}
```

这份TypeScript 5.8最佳实践指南涵盖了新特性、类型安全、高级类型技巧和性能优化，为项目开发提供全面的TypeScript使用指导。