# NestJS Boilerplate with ESLint, Prettier, Swagger, and Versioning

This is a NestJS boilerplate project setup with various configurations, including ESLint, Prettier, Swagger, body parser, and global validation pipes. It supports versioning, CORS, and environment configurations.

## Features:

- **ESLint & Prettier** for code quality and formatting
- **Swagger** for API documentation
- **CORS** enabled
- **Global Validation Pipes** for input validation
- **Body Parsing** with custom limits
- **Versioning** using URI
- **Optional Keycloak Authentication:** Easily integrate Keycloak for authentication and authorization.
- **Logging Interceptor**
- **dotenv** configuration for environment management

## Prerequisites:

- **Node.js** (v18 or higher recommended)
- **npm** (or **yarn** or **pnpm** if preferred)
- **NestJS** (framework)
- **TypeScript** (compiler)

## Installation

Clone the repository and install dependencies:

```bash
git clone git@github.com:codeupscale/boilerplate-nestjs.git
cd boilerplate-nestjs
npm install
```

If you face issues related to peer dependencies, you can use the `--legacy-peer-deps` flag:

```bash
npm install --legacy-peer-deps
```

## Configuration

### .env

Ensure you have a `.env` file in your project root. Example:

```bash
cp .env.example .env
```

```env
NODE_ENV=development
PORT=4040
```

### Install Husky (If Not Already Done)

Husky ensures that Git hooks (like pre-commit) are working correctly. After cloning the repository, run:

```bash
npm run prepare
```

This will install the Husky Git hooks, which include pre-commit hooks for linting, formatting, etc.

### Verify Linting and Formatting

The repository includes ESLint and Prettier for maintaining code quality and consistency. To verify that these tools are working, you can run:

```bash
npm run lint
npm run format
```

You can also use lint-staged to check staged files before committing:

```bash
npx lint-staged
```

### Configuration Setup

The application uses `@nestjs/config` to manage environment variables. The `NODE_ENV` value is fetched from the `.env` file and is validated against an enum `Environment` for type safety.

## Running the Application

To start the application in development mode:

```bash
npm run start:dev
```

For production build:

```bash
npm run build
npm run start:prod
```

## Available Scripts

- `start:dev` – Starts the server in development mode with hot-reloading
- `start:prod` – Starts the server in production mode
- `build` – Compiles the TypeScript files
- `lint` – Runs ESLint to check for code quality issues
- `format` – Runs Prettier to format code
- `test` – Runs tests
- `test:e2e` – Runs end-to-end tests
- `postinstall:keycloak` - Run Keycloak setup

## Keycloak Setup (Optional)

This boilerplate includes an optional Keycloak authentication setup. You can enable it easily with a single command.

### Steps to Set Up Keycloak:

1. Run the Keycloak Setup Command

```bash
npm run postinstall:keycloak
```

2. What This Command Does

- Adds Keycloak configuration to the `.env` file.
- Installs necessary dependencies (`keycloak-connect`, `nest-keycloak-connect`, `jwt-decode`, `axios`).
- Creates Keycloak module files in the `src/keycloak` directory.

3. Keycloak Configuration in .env

After running the setup, the following lines will be added to your .env file:

```env
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=your-realm
KEYCLOAK_CLIENT_ID=your-client-id
KEYCLOAK_SECRET=your-client-secret
```

4. Generated Keycloak Module Files

- `src/keycloak/keycloak.module.ts`
- `src/keycloak/keycloak.service.ts`
- `src/keycloak/keycloak.middleware.ts`

5. Importing KeycloakModule in Your App

Modify `app.module.ts` to include the Keycloak module:

```code
import { Module } from '@nestjs/common';
import { KeycloakModule } from './keycloak/keycloak.module';

@Module({
  imports: [KeycloakModule],
})
export class AppModule {}
```

## Swagger Documentation

Swagger UI is available when the app is running in non-production environments. You can access the API documentation at:

```
http://localhost:4040/api-docs
```

or

```
http://localhost:3000/api
```

This provides a detailed description of all available endpoints, including authentication details.

## Optional: Versioning Configuration

By default, versioning is disabled globally for the API. If you prefer to use versioning, you can enable it easily.
Modify `.env` file: Open or create the `.env` file in the root of your project, and set the `ENABLE_VERSIONING` variable:

```env
ENABLE_VERSIONING=true
```

The version can be specified in the URL like this:

```
http://localhost:4040/api/v1/your-endpoint
```

### Global Prefix:

The global prefix for the API is set to `api`, and the default API version is `v1`.

## Middleware and Pipes Setup

### Body Parser:

Custom body parser configuration is applied with a file size limit of 50MB:

```typescript
app.use(bodyParser.json({ limit: '50mb' }));
app.use(
  bodyParser.urlencoded({
    limit: '50mb',
    extended: true,
    parameterLimit: 50000,
  }),
);
```

### Global Validation Pipes:

The app uses global validation pipes with the following options:

- **transform**: Automatically transforms payloads into DTO instances.
- **whitelist**: Strips out properties that are not defined in the DTO.
- **forbidNonWhitelisted**: Throws an error if any non-whitelisted properties are sent.

Example of custom error handling for validation:

```typescript
exceptionFactory: (validationErrors: ValidationError[] = []) => {
  const errorMessages = validationErrors.map(error => ({
    property: error.property,
    constraints: error.constraints,
  }));
  return new BadRequestException({
    statusCode: 400,
    message: 'Validation failed',
    errors: errorMessages,
  });
},
```

## CORS Setup

CORS is enabled for all origins (`*`). You can replace it with specific domains if required.

```typescript
app.enableCors({
  origin: '*',
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  allowedHeaders: 'Content-Type, Accept',
  credentials: true,
});
```

## File Structure

```
│-- src/
├──── app.module.ts          # Main module
├──── app.controller.ts      # Main controller
├──── app.service.ts         # Main service
├──── config/                # Configuration files and enums
├──── shared/                # Shared modules like interceptors
├──── keycloak/              # Auto-created during Keycloak setup
└──── main.ts                # Application bootstrap
│──── .env.example
│──── package.json
│──── README.md

```

## Gitignore

Ensure that your `.gitignore` includes the following to prevent unnecessary files from being tracked:

```gitignore
# compiled output
/dist
/node_modules
/build

# Logs
logs
*.log
npm-debug.log*
pnpm-debug.log*
yarn-debug.log*
yarn-error.log*
lerna-debug.log*

# OS
.DS_Store

# Tests
/coverage
/.nyc_output

# IDEs and editors
/.idea
.project
.classpath
.c9/
*.launch
.settings/
*.sublime-workspace

# IDE - VSCode
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json

# dotenv environment variable files
.env
.env.development.local
.env.test.local
.env.production.local
.env.local

# temp directory
.temp
.tmp

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Diagnostic reports
report.[0-9]*.[0-9]*.[0-9]*.[0-9]*.json

# package-lock.json should be ignored
package-lock.json
```

## Conclusion

This boilerplate provides a solid foundation for building scalable NestJS applications with various essential features like validation, CORS, Swagger, and versioning. It follows best practices for maintainability and modularity, with a focus on clean code and security.

Happy coding!
