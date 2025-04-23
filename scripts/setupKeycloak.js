const fs = require('fs');
const path = require('path');

// Function to update .env file for Keycloak setup
const updateEnvFile = () => {
  const envFilePath = path.join(__dirname, '../.env');
  const keycloakEnvConfig = `
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=your-realm
KEYCLOAK_CLIENT_ID=your-client-id
KEYCLOAK_CLIENT_SECRET=your-client-secret
  `;

  if (!fs.existsSync(envFilePath)) {
    console.log('Creating .env file...');
    fs.writeFileSync(envFilePath, keycloakEnvConfig);
  } else {
    const envFileContent = fs.readFileSync(envFilePath, 'utf-8');
    if (!envFileContent.includes('KEYCLOAK_URL')) {
      console.log('Adding Keycloak configuration to .env file...');
      fs.appendFileSync(envFilePath, keycloakEnvConfig);
    } else {
      console.log('.env already contains Keycloak configuration.');
    }
  }
};

// Function to install necessary Keycloak dependencies
function installKeycloakDependencies() {
  console.log('Installing Keycloak dependencies...');

  const exec = require('child_process').exec;
  exec(
    'npm install keycloak-connect nest-keycloak-connect jwt-decode axios --legacy-peer-deps',
    (err, stdout, stderr) => {
      if (err) {
        console.error(`Error installing Keycloak dependencies: ${stderr}`);
        return;
      }
      console.log(stdout);
      console.log('Keycloak dependencies installed successfully.');
    },
  );
}

function createKeycloakModule() {
  const moduleContent = `
  import { Module } from '@nestjs/common';
  import { KeycloakConnectModule } from 'nest-keycloak-connect';
  import { KeycloakService } from './keycloak.service';
  
  @Module({
    imports: [KeycloakConnectModule],
    providers: [KeycloakService],
    exports: [KeycloakService],
  })
  export class KeycloakModule {}
  `;

  const serviceContent = `
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

@Injectable()
export class KeycloakServicess {
  private keycloakAuthServerUrl;
  private realm;

  constructor(private readonly configService: ConfigService) {
    this.keycloakAuthServerUrl = this.configService.get(
      'KEYCLOAK_AUTH_SERVER_URL',
    );
    this.realm = this.configService.get('KEYCLOAK_REALM');
  }

  async validateToken(token: string): Promise<any> {
    try {
      const decodedToken: any = jwtDecode(token);

      // Check token expiration
      if (decodedToken.exp * 1000 < Date.now()) {
        throw new UnauthorizedException('Token has expired');
      }

      // Validate token against Keycloak server if needed
      await this.verifyTokenWithKeycloak(token);

      return decodedToken;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
  private async verifyTokenWithKeycloak(token: string): Promise<void> {
    try {
      const response = await axios.get(
        \`${this.keycloakAuthServerUrl}/realms/${this.realm}/protocol/openid-connect/userinfo\`,
        {
          headers: {
            Authorization: \`Bearer \${token}\`,
          },
        },
      );
      if (!response.data) {
        throw new Error('Invalid token');
      }
    } catch (error) {
      throw new UnauthorizedException('Token validation failed with Keycloak');
    }
  }
}
  `;

  const middlewareContent = `
  import {
    BadGatewayException,
    Injectable,
    NestMiddleware,
  } from "@nestjs/common";
  import { Request, Response, NextFunction } from "express";
  import { jwtDecode } from "jwt-decode";
  
  @Injectable()
  export class KeycloakMiddleware implements NestMiddleware {
    async use(req: Request, res: Response, next: NextFunction) {
      if (!req.headers.authorization) {
        throw new BadGatewayException("Authorization token missing");
      }
      const decodeTokenData = jwtDecode(req.headers.authorization);
      next();
    }
  }

  `;

  const modulePath = path.join(__dirname, '../src/keycloak/keycloak.module.ts');
  const servicePath = path.join(
    __dirname,
    '../src/keycloak/keycloak.service.ts',
  );
  const middlewarePath = path.join(
    __dirname,
    '../src/keycloak/keycloak.middleware.ts',
  );

  if (!fs.existsSync(modulePath)) {
    console.log('Creating Keycloak module...');
    fs.mkdirSync(path.join(__dirname, '../src/keycloak'), { recursive: true });
    fs.writeFileSync(modulePath, moduleContent);
    fs.writeFileSync(servicePath, serviceContent);
    fs.writeFileSync(middlewarePath, middlewareContent);
  } else {
    console.log('Keycloak module already exists.');
  }
}

function setupKeycloak() {
  console.log('Setting up Keycloak...');

  // Ensure necessary files are set up
  updateEnvFile();
  installKeycloakDependencies();
  createKeycloakModule();

  console.log('Keycloak setup completed.');
}

setupKeycloak();
