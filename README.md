> ### Cervello NestJS backend codebase

---

## Installation

Ensure you have node 20.11.0+ and npm 10.8.2+

Install dependencies with legacy peer deps

    npm install --legacy-peer-deps

after installing dependencies, run the following command to prepare the project

    npm run prepare

Copy environment file and update configuration

    cp .env.example .env

Update the following in your .env file:

- `PORT` - Application port
- S3 credentials
- Database credentials

## Development

### Available Scripts

| Command                                           | Description                       |
| ------------------------------------------------- | --------------------------------- |
| `npm start`                                       | Start application                 |
| `npm run start:dev`                               | Start in watch mode (development) |
| `npm run start:prod`                              | Start production build            |
| `npm run typeorm`                                 | Run TypeORM CLI                   |
| `npm run migration:run`                           | Run migrations                    |
| `npm run migration:create --name=CreateUserTable` | Create new migration              |
| `npm run lint`                                    | Run lint                          |
| `npm run format`                                  | Format code                       |

### API Documentation

- Swagger UI: [http://localhost:4000/api/](http://localhost:4000/api/)
- Default port: 4000 (configurable in .env)

## Authentication

The application uses JWT (JSON Web Token) for authentication. The token
is passed with each request using the `Authorization` header with `Token`
scheme. The JWT authentication middleware handles the validation and
authentication of the token.

## Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [JWT Documentation](https://jwt.io/)
